const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3200;
const STORE_PATH = path.join(__dirname, "data", "enrollments.json");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

function initStore() {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, "[]", "utf8");
  }
}

function readEnrollments() {
  initStore();
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8") || "[]");
}

function writeEnrollments(rows) {
  initStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(rows, null, 2), "utf8");
}

app.get("/api/enrollments", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const branch = String(req.query.branch || "").trim().toUpperCase();
  let rows = readEnrollments();

  if (branch && branch !== "ALL") {
    rows = rows.filter((item) => item.branch.toUpperCase() === branch);
  }
  if (q) {
    rows = rows.filter(
      (item) =>
        item.fullName.toLowerCase().includes(q) ||
        item.rollCode.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
    );
  }
  res.json({ total: rows.length, items: rows });
});

app.post("/api/enrollments", (req, res) => {
  const fullName = String(req.body.fullName || "").trim();
  const rollCode = String(req.body.rollCode || "").trim().toUpperCase();
  const branch = String(req.body.branch || "").trim().toUpperCase();
  const semester = Number(req.body.semester) || 3;
  const email = String(req.body.email || "").trim().toLowerCase();

  if (!fullName || !rollCode || !branch || !email) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const rows = readEnrollments();
  if (rows.some((r) => r.rollCode === rollCode)) {
    return res.status(409).json({ error: `Roll code ${rollCode} is already enrolled.` });
  }

  const entry = {
    id: `ENR-${Date.now().toString(36).toUpperCase()}`,
    fullName,
    rollCode,
    branch,
    semester,
    email,
    registeredAt: new Date().toISOString()
  };

  rows.unshift(entry);
  writeEnrollments(rows);
  res.status(201).json(entry);
});

app.delete("/api/enrollments/:id", (req, res) => {
  const rows = readEnrollments();
  const next = rows.filter((r) => r.id !== req.params.id);
  if (next.length === rows.length) {
    return res.status(404).json({ error: "Enrollment record not found." });
  }
  writeEnrollments(next);
  res.json({ deleted: true, id: req.params.id });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Campus Enrollment Desk running at http://localhost:${PORT}`);
  });
}

module.exports = app;
