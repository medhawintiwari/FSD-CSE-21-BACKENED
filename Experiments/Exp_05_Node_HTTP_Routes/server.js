const http = require("http");

const PORT = Number(process.env.PORT) || 3005;

let nextTaskId = 3;
const tasks = [
  { id: 1, title: "Build HTTP server without Express", done: true },
  { id: 2, title: "Test GET, POST, PUT, DELETE endpoints", done: false }
];

function respondJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error("Request body too large"));
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON payload"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const path = parsedUrl.pathname;
  const method = req.method;

  try {
    if (method === "GET" && path === "/") {
      return respondJson(res, 200, {
        experiment: "Experiment 5 - Core Node.js HTTP REST Routes",
        routes: [
          "GET /tasks",
          "GET /tasks/:id",
          "POST /tasks",
          "PUT /tasks/:id",
          "DELETE /tasks/:id"
        ]
      });
    }

    if (method === "GET" && path === "/tasks") {
      return respondJson(res, 200, { success: true, count: tasks.length, data: tasks });
    }

    const match = path.match(/^\/tasks\/(\d+)$/);
    const taskId = match ? Number(match[1]) : null;

    if (method === "GET" && taskId !== null) {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return respondJson(res, 404, { success: false, message: "Task not found" });
      return respondJson(res, 200, { success: true, data: task });
    }

    if (method === "POST" && path === "/tasks") {
      const body = await parseJsonBody(req);
      if (!body.title || typeof body.title !== "string") {
        return respondJson(res, 400, { success: false, message: "Field 'title' is required" });
      }
      const newTask = {
        id: nextTaskId++,
        title: body.title.trim(),
        done: Boolean(body.done)
      };
      tasks.push(newTask);
      return respondJson(res, 201, { success: true, data: newTask });
    }

    if (method === "PUT" && taskId !== null) {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return respondJson(res, 404, { success: false, message: "Task not found" });
      const body = await parseJsonBody(req);
      if (body.title !== undefined) task.title = String(body.title).trim();
      if (body.done !== undefined) task.done = Boolean(body.done);
      return respondJson(res, 200, { success: true, data: task });
    }

    if (method === "DELETE" && taskId !== null) {
      const index = tasks.findIndex((t) => t.id === taskId);
      if (index === -1) return respondJson(res, 404, { success: false, message: "Task not found" });
      const [removed] = tasks.splice(index, 1);
      return respondJson(res, 200, { success: true, message: "Task removed", data: removed });
    }

    return respondJson(res, 404, { success: false, message: "Route not found" });
  } catch (err) {
    return respondJson(res, 400, { success: false, message: err.message });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Experiment 5 HTTP routes server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
