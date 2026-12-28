import { useEffect, useState } from "react";

const BLANK = { sku: "", title: "", group: "Peripherals", unitPrice: "", stock: "10" };

export default function App() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ count: 0, totalValue: 0, lowStock: 0, groups: [] });
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [form, setForm] = useState(BLANK);
  const [editingSku, setEditingSku] = useState(null);
  const [toast, setToast] = useState("");

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const refresh = async () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (group !== "All") params.set("group", group);

    const [itemsRes, sumRes] = await Promise.all([
      fetch(`/api/items?${params.toString()}`),
      fetch("/api/summary")
    ]);
    setItems(await itemsRes.json());
    setSummary(await sumRes.json());
  };

  useEffect(() => {
    refresh().catch(() => flash("Backend API offline (start backend on port 5100)."));
  }, [query, group]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingSku ? `/api/items/${editingSku}` : "/api/items";
    const method = editingSku ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        unitPrice: Number(form.unitPrice),
        stock: Number(form.stock)
      })
    });
    const data = await res.json();
    if (!res.ok) return flash(data.message || "Could not save item.");
    setForm(BLANK);
    setEditingSku(null);
    flash(editingSku ? `Updated ${data.sku}` : `Added ${data.sku}`);
    refresh();
  };

  const startEdit = (item) => {
    setEditingSku(item.sku);
    setForm({
      sku: item.sku,
      title: item.title,
      group: item.group,
      unitPrice: String(item.unitPrice),
      stock: String(item.stock)
    });
  };

  const removeItem = async (sku) => {
    await fetch(`/api/items/${sku}`, { method: "DELETE" });
    flash(`Removed ${sku}`);
    refresh();
  };

  return (
    <div className="shell">
      <header className="head">
        <div>
          <h1>Inventory Pulse</h1>
          <p>Catalog &amp; stock control powered by Express REST API</p>
        </div>
      </header>

      <section className="kpis">
        <div className="kpi">
          <span>Active SKUs</span>
          <strong>{summary.count}</strong>
        </div>
        <div className="kpi">
          <span>Inventory Value</span>
          <strong>&#8377;{Number(summary.totalValue).toLocaleString("en-IN")}</strong>
        </div>
        <div className="kpi alert">
          <span>Low Stock (&le;5)</span>
          <strong>{summary.lowStock}</strong>
        </div>
      </section>

      {toast && <div className="notice">{toast}</div>}

      <div className="workspace">
        <aside className="panel">
          <h2>{editingSku ? `Edit ${editingSku}` : "Register SKU"}</h2>
          <form onSubmit={handleSubmit}>
            {!editingSku && (
              <div className="field">
                <label>SKU Code (optional)</label>
                <input
                  placeholder="LAB-106"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>
            )}
            <div className="field">
              <label>Item Title</label>
              <input
                required
                placeholder="4K Webcam"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Category</label>
              <input
                required
                placeholder="Peripherals"
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}
              />
            </div>
            <div className="pair">
              <div className="field">
                <label>Price (&#8377;)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.unitPrice}
                  onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Stock Qty</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-accent">
              {editingSku ? "Save Update" : "Add to Catalog"}
            </button>
            {editingSku && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditingSku(null);
                  setForm(BLANK);
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </aside>

        <main className="panel">
          <div className="controls">
            <input
              className="search-bar"
              type="search"
              placeholder="Search by SKU, title, or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="chips">
              {["All", ...summary.groups].map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`chip ${group === g ? "active" : ""}`}
                  onClick={() => setGroup(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="cards">
            {items.map((item) => (
              <article key={item.sku} className="item-card">
                <div className="sku-row">
                  <span>{item.sku} &bull; {item.group}</span>
                  <span className={`stock-pill ${item.stock <= 5 ? "stock-low" : "stock-ok"}`}>
                    {item.stock} left
                  </span>
                </div>
                <h3>{item.title}</h3>
                <div className="price">&#8377;{Number(item.unitPrice).toLocaleString("en-IN")}</div>
                <div className="card-btns">
                  <button type="button" className="btn-xs" onClick={() => startEdit(item)}>Edit</button>
                  <button type="button" className="btn-xs btn-del" onClick={() => removeItem(item.sku)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
