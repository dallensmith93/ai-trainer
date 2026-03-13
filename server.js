const http = require("http");
const fs = require("fs");
const path = require("path");
const { createTrainingPlan } = require("./agents/managerAgent");

const trainers = require("./data/trainers.json");
const clients = require("./data/clients.json");

const publicDir = path.join(__dirname, "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function serveFile(response, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(response, 404, { error: "File not found" });
      return;
    }

    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath)] || "text/plain; charset=utf-8",
    });
    response.end(content);
  });
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, "http://localhost");

  if (request.method === "GET" && requestUrl.pathname === "/api/trainers") {
    sendJson(response, 200, trainers);
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/api/clients") {
    sendJson(response, 200, clients);
    return;
  }

  if (request.method === "POST" && requestUrl.pathname === "/api/run-plan") {
    try {
      const body = await readBody(request);
      const { clientId } = JSON.parse(body || "{}");
      const result = createTrainingPlan({ trainers, clients, clientId });

      if (result.error) {
        sendJson(response, 404, result);
        return;
      }

      sendJson(response, 200, result);
    } catch (error) {
      sendJson(response, 400, { error: "Invalid request payload" });
    }
    return;
  }

  const sanitizedPath = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const filePath = path.join(publicDir, sanitizedPath);

  if (!filePath.startsWith(publicDir)) {
    sendJson(response, 403, { error: "Forbidden" });
    return;
  }

  serveFile(response, filePath);
});

const port = 3003;
const host = "127.0.0.1";

server.listen(port, host, () => {
  console.log("AI Trainer Manager running on http://localhost:3003");
});

server.on("error", (error) => {
  console.error(`AI Trainer Manager failed to start on http://localhost:3003: ${error.message}`);
  process.exit(1);
});
