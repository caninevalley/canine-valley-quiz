export default async (req) => {
  try {
    if (req.method !== "POST") return { statusCode: 405, body: "Method Not Allowed" };

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return { statusCode: 500, body: "Missing OPENAI_API_KEY" };

    const body = JSON.parse(req.body || "{}");
    const { scores, archetype, recommendedCourseIds, courseCatalog } = body;

    const schema = {
      name: "canine_valley_quiz_result",
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          headline: { type: "string" },
          oneLine: { type: "string" },
          summary: { type: "string" },
          strengths: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 6 },
          watchouts: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 },
          trainingPriorities: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
          courseReasons: {
            type: "array",
            minItems: 1,
            maxItems: 3,
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                courseId: { type: "string" },
                reason: { type: "string" }
              },
              required: ["courseId", "reason"]
            }
          }
        },
        required: ["headline", "oneLine", "summary", "strengths", "watchouts", "trainingPriorities", "courseReasons"]
      }
    };

    const input = [
      {
        role: "system",
        content:
          "Write a premium, concise dog personality result. Use ONLY the provided scores, archetype, and course IDs. Do not invent courses. No fluff. Make it actionable. Avoid medical claims."
      },
      {
        role: "user",
        content: JSON.stringify({
          scores,
          archetype,
          recommendedCourseIds,
          courseCatalog
        })
      }
    ];

    const resp = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5",
        input,
        text: {
          format: {
            type: "json_schema",
            json_schema: schema
          }
        }
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return { statusCode: resp.status, body: errText };
    }

    const data = await resp.json();
    const outputText = data.output_text || "";

    let result;
    try {
      result = JSON.parse(outputText);
    } catch {
      return { statusCode: 500, body: "Model returned non-JSON output." };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result)
    };
  } catch (e) {
    return { statusCode: 500, body: String(e?.message || e) };
  }
};
