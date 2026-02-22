export const handler = async (event) => {
  try {
    // CORS preflight (safe even if you don't need it)
    if (event.httpMethod === "OPTIONS") {
      return {
        statusCode: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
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

    const body = JSON.parse(event.body || "{}");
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
          watchouts: { type: "array", items: {

