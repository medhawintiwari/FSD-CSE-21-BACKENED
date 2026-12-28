const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3001;
const DATA_FILE = path.join(__dirname, "students.json");

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readStudents() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

function saveStudents(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Student Records</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto;">
  <h1>Student Record Management</h1>
  <form method="POST" action="/add" style="display: grid; gap: 12px;">
    <label>Student Name <input type="text" name="name" required /></label>
    <label>Roll Number <input type="text" name="roll" required /></label>
    <label>Course <input type="text" name="course" required /></label>
    <label>Email <input type="email" name="email" required /></label>
    <button type="submit" style="padding: 8px 14px;">Add Student</button>
  </form>
  <p><a href="/students">View Saved Students</a></p>
</body>
</html>`);
  }

  if (req.method === "POST" && req.url === "/add") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const form = new URLSearchParams(body);
      const students = readStudents();
      students.push({
        id: Date.now().toString(),
        name: form.get("name")?.trim() || "",
        roll: form.get("roll")?.trim() || "",
        course: form.get("course")?.trim() || "",
        email: form.get("email")?.trim() || ""
      });
      saveStudents(students);
      res.writeHead(302, { Location: "/students" });
      res.end();
    });
    return;
  }

  if (req.method === "GET" && req.url === "/students") {
    const students = readStudents();
    const rows = students
      .map(
        (s) => `<tr>
          <td>${escapeHtml(s.name)}</td>
          <td>${escapeHtml(s.roll)}</td>
          <td>${escapeHtml(s.course)}</td>
          <td>${escapeHtml(s.email)}</td>
        </tr>`
      )
      .join("");

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Saved Students</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 760px; margin: 40px auto;">
  <h1>Student Records (${students.length})</h1>
  <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse;">
    <thead><tr><th>Name</th><th>Roll Number</th><th>Course</th><th>Email</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="4">No students added yet.</td></tr>'}</tbody>
  </table>
  <p><a href="/">Add Another Student</a></p>
</body>
</html>`);
  }

  if (req.method === "GET" && req.url === "/api/students") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify(readStudents()));
  }

  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h1>404 - Page Not Found</h1><a href='/'>Go Home</a>");
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Assignment 1 Student Records server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
