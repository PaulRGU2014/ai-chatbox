const HUGGINGFACE_MODEL_URL = "https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta";

const jsonResponse = (statusCode, payload) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization"
  },
  body: JSON.stringify(payload)
});

const parseEventBody = (body) => {
  if (!body) return {};
  if (typeof body === "string") return JSON.parse(body);
  if (typeof body === "object") return body;
  return {};
};

const extractReplyText = (hfData) => {
  if (Array.isArray(hfData) && hfData.length > 0) {
    const firstItem = hfData[0];
    if (typeof firstItem === "string") return firstItem;
    if (firstItem?.generated_text) return firstItem.generated_text;
    if (firstItem?.summary_text) return firstItem.summary_text;
  }

  if (hfData?.generated_text) return hfData.generated_text;
  if (hfData?.answer) return hfData.answer;

  return "I could not generate a response right now.";
};

export const handler = async (event) => {
  try {
    const method = event?.requestContext?.http?.method || event?.httpMethod;

    if (method === "OPTIONS") {
      return jsonResponse(200, { ok: true });
    }

    if (method !== "POST") {
      return jsonResponse(405, { error: "Method not allowed. Use POST." });
    }

    if (!process.env.HF_API_KEY) {
      return jsonResponse(500, { error: "Missing HF_API_KEY environment variable." });
    }

    let payload;
    try {
      payload = parseEventBody(event?.body);
    } catch {
      return jsonResponse(400, { error: "Invalid JSON body." });
    }

    const message = payload?.message?.trim();
    if (!message) {
      return jsonResponse(400, { error: "'message' is required and must be a non-empty string." });
    }

    const hfResponse = await fetch(HUGGINGFACE_MODEL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HF_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inputs: message,
        options: {
          wait_for_model: true
        }
      })
    });

    const hfData = await hfResponse.json();

    if (!hfResponse.ok) {
      const hfError = hfData?.error || "HuggingFace API request failed.";
      return jsonResponse(502, { error: hfError });
    }

    const reply = extractReplyText(hfData);
    return jsonResponse(200, { reply });
  } catch (error) {
    console.error("Unhandled Lambda error:", error);
    return jsonResponse(500, {
      error: "Internal server error.",
      details: error?.message || "Unknown error"
    });
  }
};
