import { useEffect, useMemo, useState } from "react";
import "./App.css";

const EMPTY_FORM = {
  name: "",
  rollNo: "",
  email: "",
  age: "",
  branch: "CSE",
  semester: "3"
};

const BRANCHES = ["CSE", "IT", "ECE", "ME", "EE", "BCA", "MCA"];

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const flash = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (branchFilter !== "ALL") params.set("branch", branchFilter);
      const res = await fetch(`/api/students?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to load students");
      setStudents(json.data || []);
    } catch (err) {
      flash("error", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [search, branchFilter]);

  const stats = useMemo(() => {
    const total = students.length;
    const avgAge = total
      ? (students.reduce((sum, s) => sum + Number(s.age), 0) / total).toFixed(1)
      : "0";
    const uniqueBranches = new Set(students.map((s) => s.branch)).size;
    return { total, avgAge, uniqueBranches };
  }, [students]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      rollNo: Number(form.rollNo),
      age: Number(form.age),
      semester: Number(form.semester)
    };

    try {
      const url = editingId ? `/api/students/${editingId}` : "/api/students";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Operation failed");

      flash("ok", editingId ? "Student record updated." : "Student added.");
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadStudents();
    } catch (err) {
      flash("error", err.message);
    }
  };

  const startEdit = (student) => {
    setEditingId(student._id);
    setForm({
      name: student.name,
      rollNo: String(student.rollNo),
      email: student.email,
      age: String(student.age),
      branch: student.branch,
      semester: String(student.semester)
    });
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Delete failed");
      flash("ok", "Student deleted.");
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      loadStudents();
    } catch (err) {
      flash("error", err.message);
    }
  };

  return (
    <div className="sms-shell">
      <header className="sms-header">
        <div>
          <h1>Student Management System</h1>
          <p>Experiment 12 &mdash; React + Express + MongoDB + Docker</p>
        </div>
      </header>

      <section className="sms-stats" aria-label="Summary statistics">
        <div className="stat-card">
          <span>Total Students</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span>Average Age</span>
          <strong>{stats.avgAge}</strong>
        </div>
        <div className="stat-card">
          <span>Branches Active</span>
          <strong>{stats.uniqueBranches}</strong>
        </div>
      </section>

      {notice && (
        <div className={`alert ${notice.type === "error" ? "alert-error" : "alert-ok"}`}>
          {notice.text}
        </div>
      )}

      <div className="sms-layout">
        <section className="panel">
          <h2>{editingId ? "Edit Student" : "Add New Student"}</h2>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="row-2">
              <div className="field">
                <label htmlFor="rollNo">Roll No</label>
                <input id="rollNo" name="rollNo" type="number" value={form.rollNo} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="age">Age</label>
                <input id="age" name="age" type="number" min="15" max="100" value={form.age} onChange={handleChange} required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="row-2">
              <div className="field">
                <label htmlFor="branch">Branch</label>
                <select id="branch" name="branch" value={form.branch} onChange={handleChange}>
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="semester">Semester</label>
                <select id="semester" name="semester" value={form.semester} onChange={handleChange}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>Sem {sem}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="btn-row">
              <button type="submit" className="btn btn-primary">
                {editingId ? "Update Student" : "Save Student"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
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
        </section>

        <section className="panel">
          <h2>Enrolled Students</h2>
          <div className="toolbar">
            <input
              type="search"
              placeholder="Search by name, email, or branch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
              <option value="ALL">All Branches</option>
              {BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="table-wrap">
            {loading ? (
              <p className="empty-msg">Loading students...</p>
            ) : students.length === 0 ? (
              <p className="empty-msg">No student records found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Roll</th>
                    <th>Name</th>
                    <th>Branch</th>
                    <th>Sem</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s._id}>
                      <td>{s.rollNo}</td>
                      <td>{s.name}</td>
                      <td>{s.branch}</td>
                      <td>{s.semester}</td>
                      <td>{s.age}</td>
                      <td>{s.email}</td>
                      <td className="actions-cell">
                        <button type="button" className="btn btn-edit" onClick={() => startEdit(s)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger" onClick={() => handleDelete(s._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
