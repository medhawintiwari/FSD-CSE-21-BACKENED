const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = Number(process.env.PORT) || 3009;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true, unique: true },
    age: { type: Number, required: true, min: 15, max: 100 },
    branch: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true }
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema, "students");

app.get("/", (req, res) => {
  res.json({
    experiment: "Experiment 9 - Express + MongoDB Student REST API",
    endpoints: [
      "GET /students",
      "GET /students/:id",
      "POST /students",
      "PUT /students/:id",
      "DELETE /students/:id"
    ]
  });
});

app.get("/students", async (req, res) => {
  try {
    const list = await Student.find().sort({ rollNo: 1 });
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/students/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/students", async (req, res) => {
  try {
    const created = await Student.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    const code = err.code === 11000 ? 409 : 400;
    const message = err.code === 11000 ? "Roll number already exists" : err.message;
    res.status(code).json({ success: false, message });
  }
});

app.put("/students/:id", async (req, res) => {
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
    res.status(400).json({ success: false, message: err.message });
  }
});

app.delete("/students/:id", async (req, res) => {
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

async function boot() {
  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected:", MONGO_URI);
  app.listen(PORT, () => console.log(`Experiment 9 REST API running on http://localhost:${PORT}`));
}

if (require.main === module) {
  boot().catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
}

module.exports = app;
