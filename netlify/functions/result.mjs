export const handler = async (event) => {
  try {
    // CORS preflight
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

    // Hard timeout to avoid Netlify 30s timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    let resp;
    try {
      resp = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          // Use a model that reliably supports Structured Outputs
          model: "gpt-4o-mini",
          max_output_tokens: 500,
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
              strict: true,
              schema: schema.schema
            }
          }
        })
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!resp.ok) {
      const errText = await resp.text();
      return {
        statusCode: resp.status,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: errText
      };
    }

    const data = await resp.json();

    // Extract structured JSON
    let result = null;

    // Preferred: output[].content[].json
    if (Array.isArray(data.output)) {
      for (const item of data.output) {
        const content = item?.content;
        if (!Array.isArray(content)) continue;

        for (const c of content) {
          if (c?.type === "json" && c?.json && typeof c.json === "object") {
            result = c.json;
            break;
          }
          if (c?.json && typeof c.json === "object") {
            result = c.json;
            break;
          }
          if (typeof c?.text === "string") {
            try {
              result = JSON.parse(c.text);
              break;
            } catch {}
          }
        }
        if (result) break;
      }
    }

    // Fallback: output_text
    if (!result && typeof data.output_text === "string") {
      try {
        result = JSON.parse(data.output_text);
      } catch {}
    }

    // Debug fallback: return some of the model output so we can see structure
    if (!result) {
      return {
        statusCode: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        },
        body: JSON.stringify({
          error: "Model returned non-JSON output.",
          debug: {
            output: data.output ?? null,
            output_text: data.output_text ?? null
          }
        }).slice(0, 8000)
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
    const msg =
      e?.name === "AbortError"
        ? "OpenAI request timed out (20s)."
        : String(e?.message || e);

    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: msg
    };
  }
};
