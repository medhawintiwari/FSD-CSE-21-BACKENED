require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const Student = require("./models/Student");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    mongoConnected: mongoose.connection.readyState === 1
  });
});

app.get("/api/students", async (req, res) => {
  try {
    const { search, branch } = req.query;
    const filter = {};
    if (branch && branch !== "ALL") filter.branch = branch;
    if (search && search.trim()) {
      const pattern = new RegExp(search.trim(), "i");
      filter.$or = [{ name: pattern }, { email: pattern }, { branch: pattern }];
    }
    const list = await Student.find(filter).sort({ rollNo: 1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/students", async (req, res) => {
  try {
    const created = await Student.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    const status = err.code === 11000 ? 409 : 400;
    const message = err.code === 11000 ? "A student with this roll number already exists" : err.message;
    res.status(status).json({ success: false, message });
  }
});

app.put("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ success: false, message: "Student not found" });
    res.json({ success: true, data: updated });
  } catch (err) {
    const status = err.code === 11000 ? 409 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
});

app.delete("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Student not found" });
    res.json({ success: true, message: "Student deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Serve production React build when present
const dockerPublic = path.join(__dirname, "public");
const localDist = path.join(__dirname, "..", "frontend", "dist");
const staticRoot = fs.existsSync(dockerPublic)
  ? dockerPublic
  : fs.existsSync(localDist)
    ? localDist
    : null;

if (staticRoot) {
  app.use(express.static(staticRoot));
  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(staticRoot, "index.html"));
  });
}

async function boot() {
  await mongoose.connect(MONGO_URI);
  console.log("SMS backend connected to MongoDB:", MONGO_URI);
  app.listen(PORT, () => console.log(`SMS server listening on http://localhost:${PORT}`));
}

if (require.main === module) {
  boot().catch((err) => {
    console.error("Failed to start SMS server:", err.message);
    process.exit(1);
  });
}

module.exports = app;
