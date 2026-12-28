import { useEffect, useState } from "react";

const TRACKS = ["All", "Full-Stack", "Backend", "DevOps"];

const FALLBACK_PROFILE = {
  fullName: "Medhawin Tiwari",
  rollNo: "250032001000712",
  section: "CSE 21",
  college: "ABES Engineering College",
  headline: "Full-Stack Developer & CS Undergraduate",
  bio: "Building dependable web APIs, clean React interfaces, and containerized Node.js services.",
  github: "https://github.com/medhawintiwari"
};

export default function App() {
  const [profile, setProfile] = useState(FALLBACK_PROFILE);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [track, setTrack] = useState("All");
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [note, setNote] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.profile) setProfile(data.profile);
        if (data.skills) setSkills(data.skills);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`/api/projects?track=${encodeURIComponent(track)}`)
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => setProjects([]));
  }, [track]);

  const sendMessage = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setContact({ name: "", email: "", message: "" });
      setNote("Message saved! Thanks for reaching out.");
    } catch (err) {
      setNote(err.message);
    }
  };

  return (
    <div className="wrap">
      <nav className="nav">
        <span className="brand">{profile.fullName}</span>
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </nav>

      <header className="hero">
        <span className="kicker">{profile.section} &bull; {profile.college}</span>
        <h1>{profile.fullName}</h1>
        <p>{profile.headline}. {profile.bio}</p>
      </header>

      <section id="work" className="section">
        <div className="sec-top">
          <h2>Selected Work</h2>
          <div className="filter-bar">
            {TRACKS.map((t) => (
              <button
                key={t}
                type="button"
                className={`fbtn ${track === t ? "on" : ""}`}
                onClick={() => setTrack(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="proj-grid">
          {projects.map((p) => (
            <article key={p.id} className="proj-card">
              <div className="proj-meta">
                <span>{p.track}</span>
                <span>{p.year}</span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <div className="stack">
                {p.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="skills" className="section">
        <div className="sec-top">
          <h2>Technical Stack</h2>
        </div>
        <div className="skills-row">
          {skills.map((s) => (
            <div key={s.area} className="skill-box">
              <h3>{s.area}</h3>
              <ul>
                {s.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="section">
        <div className="sec-top">
          <h2>Get In Touch</h2>
        </div>
        <form className="contact-form" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder="Your Name"
            required
            value={contact.name}
            onChange={(e) => setContact({ ...contact, name: e.target.value })}
          />
          <input
            type="email"
            placeholder="Email Address"
            required
            value={contact.email}
            onChange={(e) => setContact({ ...contact, email: e.target.value })}
          />
          <textarea
            rows="4"
            placeholder="Write a message..."
            required
            value={contact.message}
            onChange={(e) => setContact({ ...contact, message: e.target.value })}
          />
          <button type="submit" className="submit-btn">Send Message</button>
          {note && <p className="status-txt">{note}</p>}
        </form>
      </section>

      <footer className="foot">
        <span>{profile.fullName} &mdash; Roll {profile.rollNo}</span>
        <span>Built with React + Express</span>
      </footer>
    </div>
  );
}
