import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "products.json");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

function loadProducts() {
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, "[]", "utf8");
  }
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf8") || "[]");
}

function saveProducts(products) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(products, null, 2), "utf8");
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "product-api" });
});

// GET all products
app.get("/api/products", (req, res) => {
  try {
    res.json(loadProducts());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create product
app.post("/api/products", (req, res) => {
  const { name, price, category, description = "" } = req.body;
  if (!name || price === undefined || !category) {
    return res.status(400).json({ message: "name, price, and category are required" });
  }

  const products = loadProducts();
  const nextId = products.length ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1 : 1;
  const created = {
    id: nextId,
    name: String(name).trim(),
    price: Number(price),
    category: String(category).trim(),
    description: String(description).trim()
  };

  products.push(created);
  saveProducts(products);
  res.status(201).json(created);
});

// PUT update product
app.put("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const products = loadProducts();
  const idx = products.findIndex((p) => Number(p.id) === id);
  if (idx === -1) return res.status(404).json({ message: "Product not found" });

  products[idx] = {
    ...products[idx],
    ...req.body,
    id
  };
  saveProducts(products);
  res.json(products[idx]);
});

// DELETE product
app.delete("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const products = loadProducts();
  const remaining = products.filter((p) => Number(p.id) !== id);
  if (remaining.length === products.length) {
    return res.status(404).json({ message: "Product not found" });
  }
  saveProducts(remaining);
  res.json({ message: "Product deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Product API server running at http://localhost:${PORT}`);
});
