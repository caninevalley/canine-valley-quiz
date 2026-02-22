export const handler = async (event) => {
  try {
    if (event.httpMethod === "OPTIONS") {
      return {
        statusCode: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Methods": "POST, OPTIONS"
        },
        body: ""
      };
    }

    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: "Method Not Allowed" };
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return { statusCode: 500, body: "Missing OPENAI_API_KEY" };
    }

    const { scores, archetype, recommendedCourseIds, courseCatalog } = JSON.parse(event.body || "{}");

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

    const resp = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5",
        input: [
          {
            role: "system",
            content:
              "Write a concise dog personality result. Use ONLY the provided scores, archetype, and course IDs. Do not invent courses. No fluff. Actionable. Avoid medical claims."
          },
          {
            role: "user",
            content: JSON.stringify({ scores, archetype, recommendedCourseIds, courseCatalog })
          }
        ],
text: {
  format: {
    type: "json_schema",
    name: schema.name,
    schema: schema.schema
  }
}
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return { statusCode: resp.status, body: errText };
    }

    const data = await resp.json();

// Try multiple locations for structured JSON
let result = null;

// 1) Preferred: output[0].content[] items
if (Array.isArray(data.output)) {
  for (const item of data.output) {
    const content = item?.content;
    if (!Array.isArray(content)) continue;
    for (const c of content) {
      // Some responses include { type: "output_text", text: "..." }
      if (typeof c?.text === "string") {
        try {
          result = JSON.parse(c.text);
          break;
        } catch {}
      }
      // Some include { type: "json", json: {...} }
      if (c?.json && typeof c.json === "object") {
        result = c.json;
        break;
      }
    }
    if (result) break;
  }
}

// 2) Fallback: output_text
if (!result && typeof data.output_text === "string") {
  try {
    result = JSON.parse(data.output_text);
  } catch {}
}

if (!result) {
  return {
    statusCode: 500,
    body: "Model returned non-JSON output."
  };
}


    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify(result)
    };
  } catch (e) {
    return { statusCode: 500, body: String(e?.message || e) };
  }
};
