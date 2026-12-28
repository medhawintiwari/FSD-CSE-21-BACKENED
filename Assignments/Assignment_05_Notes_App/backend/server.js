const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const NOTES_FILE = path.join(__dirname, "data", "notes.json");

app.use(cors());
app.use(express.json());

function ensureStore() {
  const dir = path.dirname(NOTES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(NOTES_FILE)) fs.writeFileSync(NOTES_FILE, "[]", "utf8");
}

function readNotes() {
  ensureStore();
  return JSON.parse(fs.readFileSync(NOTES_FILE, "utf8") || "[]");
}

function writeNotes(notes) {
  ensureStore();
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2), "utf8");
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "notes-portal-api" });
});

// GET all notes with optional ?search= and ?subject=
app.get("/api/notes", (req, res) => {
  const { search = "", subject = "All" } = req.query;
  const term = String(search).trim().toLowerCase();

  let notes = readNotes();
  if (subject && subject !== "All") {
    notes = notes.filter((n) => n.subject.toLowerCase() === String(subject).toLowerCase());
  }
  if (term) {
    notes = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(term) ||
        n.subject.toLowerCase().includes(term) ||
        (n.unit || "").toLowerCase().includes(term) ||
        n.content.toLowerCase().includes(term)
    );
  }
  res.json(notes);
});

// POST create a note
app.post("/api/notes", (req, res) => {
  const { title, subject = "General", unit = "Unit 1", content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  const notes = readNotes();
  const newNote = {
    id: Date.now(),
    title: String(title).trim(),
    subject: String(subject).trim(),
    unit: String(unit).trim(),
    content: String(content).trim(),
    createdAt: new Date().toISOString()
  };
  notes.unshift(newNote);
  writeNotes(notes);
  res.status(201).json(newNote);
});

// PUT update a note
app.put("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const notes = readNotes();
  const idx = notes.findIndex((n) => Number(n.id) === id);
  if (idx === -1) return res.status(404).json({ message: "Note not found" });

  notes[idx] = {
    ...notes[idx],
    title: req.body.title !== undefined ? String(req.body.title).trim() : notes[idx].title,
    subject: req.body.subject !== undefined ? String(req.body.subject).trim() : notes[idx].subject,
    unit: req.body.unit !== undefined ? String(req.body.unit).trim() : notes[idx].unit,
    content: req.body.content !== undefined ? String(req.body.content).trim() : notes[idx].content,
    updatedAt: new Date().toISOString()
  };
  writeNotes(notes);
  res.json(notes[idx]);
});

// DELETE a note
app.delete("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const notes = readNotes();
  const filtered = notes.filter((n) => Number(n.id) !== id);
  if (filtered.length === notes.length) {
    return res.status(404).json({ message: "Note not found" });
  }
  writeNotes(filtered);
  res.status(200).json({ message: "Note deleted" });
});

// GET download a single note as Markdown/text
app.get("/api/notes/:id/download", (req, res) => {
  const id = Number(req.params.id);
  const note = readNotes().find((n) => Number(n.id) === id);
  if (!note) return res.status(404).json({ message: "Note not found" });

  const safeName = note.title.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
  const body = `# ${note.title}\nSubject: ${note.subject} | ${note.unit}\n\n${note.content}\n`;
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}.md"`);
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.send(body);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Notes API server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
