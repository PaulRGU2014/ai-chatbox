import { createServer } from "node:http";

const PORT = process.env.PORT || 8787;

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
};

const parseBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error("Invalid JSON body."));
      }
    });

    req.on("error", reject);
  });

const generateMockReply = (message) =>
  `Mock reply: I received your message - "${message}".`;

const server = createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.url !== "/chat") {
      sendJson(res, 404, { error: "Route not found. Use POST /chat." });
      return;
    }

    if (req.method !== "POST") {
      sendJson(res, 405, { error: "Method not allowed. Use POST." });
      return;
    }

    const body = await parseBody(req);
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      sendJson(res, 400, { error: "'message' is required and must be a non-empty string." });
      return;
    }

    sendJson(res, 200, { reply: generateMockReply(message) });
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Internal server error." });
  }
});

server.listen(PORT, () => {
  console.log(`Mock API listening on http://localhost:${PORT}/chat`);
});
