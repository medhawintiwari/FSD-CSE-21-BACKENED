import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000/api/notes";
const EMPTY_FORM = { title: "", subject: "Web Development", unit: "Unit 1", content: "" };

export default function App() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeSubject, setActiveSubject] = useState("All");
  const [previewNote, setPreviewNote] = useState(null);
  const [status, setStatus] = useState("");

  const fetchNotes = async () => {
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error("Unable to load notes");
      setNotes(await res.json());
    } catch (err) {
      setStatus(err.message);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const subjects = useMemo(() => {
    const unique = new Set(notes.map((n) => n.subject).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [notes]);

  const visibleNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      const matchesSubject = activeSubject === "All" || n.subject === activeSubject;
      const matchesQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        (n.unit || "").toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q);
      return matchesSubject && matchesQuery;
    });
  }, [notes, search, activeSubject]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    try {
      const url = editingId ? `${API_BASE}/${editingId}` : API_BASE;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error("Failed to save note");
      setForm(EMPTY_FORM);
      setEditingId(null);
      setStatus(editingId ? "Note updated." : "Note added.");
      fetchNotes();
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete note");
      setStatus("Note deleted.");
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      fetchNotes();
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setForm({
      title: note.title,
      subject: note.subject || "General",
      unit: note.unit || "Unit 1",
      content: note.content
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(visibleNotes, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "college_notes.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const printNoteAsPdf = (note) => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>${note.title}</title>
      <style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;line-height:1.6;}
      .meta{color:#475569;margin-bottom:20px;}</style></head>
      <body><h1>${note.title}</h1>
      <div class="meta"><strong>${note.subject}</strong> &middot; ${note.unit}</div>
      <p style="white-space:pre-wrap;">${note.content}</p>
      <script>window.print();</script></body></html>
    `);
    win.document.close();
  };

  return (
    <div className="notes-shell">
      <header className="notes-header">
        <div>
          <h1>College Notes Portal</h1>
          <p>Search, filter, create, edit, and export study notes</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={exportJson}>
          Export JSON ({visibleNotes.length})
        </button>
      </header>

      {status && <div className="status-banner">{status}</div>}

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search title, subject, unit, or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="subject-chips">
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`chip ${activeSubject === sub ? "chip-active" : ""}`}
              onClick={() => setActiveSubject(sub)}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="note-form">
        <h2>{editingId ? "Edit Note" : "Add Study Note"}</h2>
        <div className="form-grid">
          <input
            type="text"
            placeholder="Note Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Subject (e.g. DBMS)"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Unit (e.g. Unit 2)"
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
          />
        </div>
        <textarea
          rows="4"
          placeholder="Write your notes here..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          required
        />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingId ? "Save Changes" : "Add Note"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="notes-grid">
        {visibleNotes.map((note) => (
          <article key={note.id} className="note-card">
            <div className="card-meta">
              <span className="badge">{note.subject}</span>
              <span className="unit">{note.unit}</span>
            </div>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
            <div className="card-actions">
              <button type="button" className="btn-sm" onClick={() => setPreviewNote(note)}>View</button>
              <button type="button" className="btn-sm" onClick={() => printNoteAsPdf(note)}>Print / PDF</button>
              <a className="btn-sm" href={`${API_BASE}/${note.id}/download`}>Download .md</a>
              <button type="button" className="btn-sm" onClick={() => handleEdit(note)}>Edit</button>
              <button type="button" className="btn-sm btn-del" onClick={() => handleDelete(note.id)}>Delete</button>
            </div>
          </article>
        ))}
        {visibleNotes.length === 0 && <p className="empty-state">No notes match your search.</p>}
      </div>

      {previewNote && (
        <div className="modal-backdrop" onClick={() => setPreviewNote(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-meta">
              <span className="badge">{previewNote.subject}</span>
              <span className="unit">{previewNote.unit}</span>
            </div>
            <h2>{previewNote.title}</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{previewNote.content}</p>
            <div className="form-actions">
              <button type="button" className="btn btn-primary" onClick={() => printNoteAsPdf(previewNote)}>
                Print / Save PDF
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setPreviewNote(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
