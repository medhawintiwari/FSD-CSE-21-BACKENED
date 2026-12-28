const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 5200;
const MESSAGES_FILE = path.join(__dirname, "data", "messages.json");

app.use(cors());
app.use(express.json());

const profile = {
  fullName: "Medhawin Tiwari",
  rollNo: "250032001000712",
  section: "CSE 21",
  college: "ABES Engineering College",
  headline: "Full-Stack Developer & CS Undergraduate",
  bio: "Building dependable web APIs, clean React interfaces, and containerized Node.js services as part of 3rd semester B.Tech CSE.",
  github: "https://github.com/medhawintiwari"
};

const showcase = [
  {
    id: "p1",
    title: "Campus Enrollment Desk",
    track: "Backend",
    year: "2026",
    summary: "Searchable student registration portal powered by Express with duplicate-roll validation and JSON storage.",
    stack: ["Node.js", "Express", "HTML/CSS"]
  },
  {
    id: "p2",
    title: "Inventory Pulse",
    track: "Full-Stack",
    year: "2026",
    summary: "Dark-mode stock monitoring dashboard with live SKU KPIs, category chips, and REST CRUD endpoints.",
    stack: ["React", "Vite", "Express"]
  },
  {
    id: "p3",
    title: "College Notes Portal",
    track: "Full-Stack",
    year: "2026",
    summary: "Academic note manager featuring subject filtering, Markdown download, JSON export, and Print-to-PDF.",
    stack: ["React", "Express", "JSON Store"]
  },
  {
    id: "p4",
    title: "Student REST API (Docker)",
    track: "DevOps",
    year: "2026",
    summary: "Containerized Express + MongoDB microservice orchestrated with Docker Compose and Render Blueprint.",
    stack: ["Docker", "MongoDB", "Mongoose"]
  }
];

const skills = [
  { area: "Languages", list: ["JavaScript (ES2024)", "TypeScript", "SQL", "HTML5", "CSS3"] },
  { area: "Backend & Data", list: ["Node.js", "Express.js", "GraphQL", "MongoDB", "Mongoose"] },
  { area: "Frontend & Tooling", list: ["React", "Vite", "Next.js", "Docker", "Git & GitHub"] }
];

function readMessages() {
  fs.mkdirSync(path.dirname(MESSAGES_FILE), { recursive: true });
  if (!fs.existsSync(MESSAGES_FILE)) fs.writeFileSync(MESSAGES_FILE, "[]", "utf8");
  return JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf8") || "[]");
}

app.get("/api/health", (req, res) => res.json({ status: "ok", owner: profile.fullName }));
app.get("/api/profile", (req, res) => res.json({ profile, skills }));
app.get("/api/projects", (req, res) => {
  const track = String(req.query.track || "All");
  const filtered = track === "All" ? showcase : showcase.filter((p) => p.track === track);
  res.json(filtered);
});

app.post("/api/messages", (req, res) => {
  const sender = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim();
  const note = String(req.body.message || "").trim();
  if (!sender || !email || !note) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }
  const all = readMessages();
  const entry = { id: Date.now(), name: sender, email, message: note, sentAt: new Date().toISOString() };
  all.unshift(entry);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(all, null, 2), "utf8");
  res.status(201).json({ received: true, id: entry.id });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Portfolio API running at http://localhost:${PORT}`));
}

module.exports = app;
