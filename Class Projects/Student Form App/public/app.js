const form = document.getElementById("enrollmentForm");
const msgEl = document.getElementById("formMessage");
const rosterEl = document.getElementById("rosterList");
const totalBadge = document.getElementById("totalBadge");
const searchBox = document.getElementById("searchBox");
const branchFilter = document.getElementById("branchFilter");

function showMessage(text, kind) {
  msgEl.textContent = text;
  msgEl.className = `feedback ${kind}`;
}

function escapeText(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

async function fetchRoster() {
  const params = new URLSearchParams();
  if (searchBox.value.trim()) params.set("q", searchBox.value.trim());
  if (branchFilter.value !== "ALL") params.set("branch", branchFilter.value);

  const res = await fetch(`/api/enrollments?${params.toString()}`);
  const data = await res.json();
  totalBadge.textContent = data.total;

  if (!data.items.length) {
    rosterEl.innerHTML = '<p class="empty">No matching student enrollments found.</p>';
    return;
  }

  rosterEl.innerHTML = data.items
    .map(
      (s) => `
      <article class="student-item">
        <div>
          <h3>${escapeText(s.fullName)}</h3>
          <div class="student-meta">
            <span class="tag">${escapeText(s.branch)} &middot; Sem ${escapeText(s.semester)}</span>
            ${escapeText(s.rollCode)} &bull; ${escapeText(s.email)}
          </div>
        </div>
        <button class="btn-remove" data-id="${escapeText(s.id)}">Remove</button>
      </article>`
    )
    .join("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(form).entries());
  const res = await fetch("/api/enrollments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const body = await res.json();
  if (!res.ok) {
    showMessage(body.error || "Failed to save record.", "err");
    return;
  }
  form.reset();
  showMessage(`Enrolled ${body.fullName} (${body.rollCode}).`, "ok");
  fetchRoster();
});

rosterEl.addEventListener("click", async (e) => {
  const btn = e.target.closest(".btn-remove");
  if (!btn) return;
  const res = await fetch(`/api/enrollments/${btn.dataset.id}`, { method: "DELETE" });
  if (res.ok) {
    showMessage("Enrollment removed.", "ok");
    fetchRoster();
  }
});

searchBox.addEventListener("input", fetchRoster);
branchFilter.addEventListener("change", fetchRoster);
fetchRoster();
