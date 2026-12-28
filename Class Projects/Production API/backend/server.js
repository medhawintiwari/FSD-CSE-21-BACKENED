import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_FILE = path.join(__dirname, "data", "catalog.json");

const app = express();
const PORT = Number(process.env.PORT) || 5100;

app.use(cors());
app.use(express.json());

function readCatalog() {
  fs.mkdirSync(path.dirname(CATALOG_FILE), { recursive: true });
  if (!fs.existsSync(CATALOG_FILE)) fs.writeFileSync(CATALOG_FILE, "[]", "utf8");
  return JSON.parse(fs.readFileSync(CATALOG_FILE, "utf8") || "[]");
}

function saveCatalog(items) {
  fs.writeFileSync(CATALOG_FILE, JSON.stringify(items, null, 2), "utf8");
}

app.get("/api/summary", (req, res) => {
  const items = readCatalog();
  const totalValue = items.reduce((acc, i) => acc + Number(i.unitPrice) * Number(i.stock), 0);
  const lowStock = items.filter((i) => Number(i.stock) <= 5).length;
  const groups = [...new Set(items.map((i) => i.group))];
  res.json({ count: items.length, totalValue, lowStock, groups });
});

app.get("/api/items", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const group = String(req.query.group || "All");
  let items = readCatalog();
  if (group !== "All") items = items.filter((i) => i.group === group);
  if (q) {
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q)
    );
  }
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const { title, group, unitPrice, stock } = req.body;
  if (!title || !group || unitPrice === undefined) {
    return res.status(400).json({ message: "title, group, and unitPrice are required" });
  }
  const items = readCatalog();
  const sku = String(req.body.sku || `LAB-${100 + items.length + 1}`).trim().toUpperCase();
  if (items.some((i) => i.sku === sku)) {
    return res.status(409).json({ message: `SKU ${sku} already exists` });
  }
  const item = {
    sku,
    title: String(title).trim(),
    group: String(group).trim(),
    unitPrice: Number(unitPrice),
    stock: Math.max(0, Number(stock) || 0)
  };
  items.unshift(item);
  saveCatalog(items);
  res.status(201).json(item);
});

app.put("/api/items/:sku", (req, res) => {
  const sku = req.params.sku.toUpperCase();
  const items = readCatalog();
  const idx = items.findIndex((i) => i.sku === sku);
  if (idx === -1) return res.status(404).json({ message: "Item not found" });

  items[idx] = {
    ...items[idx],
    title: req.body.title !== undefined ? String(req.body.title).trim() : items[idx].title,
    group: req.body.group !== undefined ? String(req.body.group).trim() : items[idx].group,
    unitPrice: req.body.unitPrice !== undefined ? Number(req.body.unitPrice) : items[idx].unitPrice,
    stock: req.body.stock !== undefined ? Math.max(0, Number(req.body.stock)) : items[idx].stock
  };
  saveCatalog(items);
  res.json(items[idx]);
});

app.delete("/api/items/:sku", (req, res) => {
  const sku = req.params.sku.toUpperCase();
  const items = readCatalog();
  const next = items.filter((i) => i.sku !== sku);
  if (next.length === items.length) return res.status(404).json({ message: "Item not found" });
  saveCatalog(next);
  res.json({ deleted: sku });
});

app.listen(PORT, () => {
  console.log(`Inventory Pulse API listening at http://localhost:${PORT}`);
});
