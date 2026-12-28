const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = Number(process.env.PORT) || 3011;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true, unique: true },
    age: { type: Number, required: true, min: 15 },
    branch: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema, "students");

app.get("/health", (req, res) => {
  res.json({
    service: "exp-11-docker-node-mongo",
    status: "ok",
    mongoConnected: mongoose.connection.readyState === 1
  });
});

app.get("/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ rollNo: 1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/students", async (req, res) => {
  try {
    const created = await Student.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

async function start() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB:", MONGO_URI);
  app.listen(PORT, () => console.log(`Dockerized API running on port ${PORT}`));
}

if (require.main === module) {
  start().catch((err) => {
    console.error("Failed to launch container app:", err.message);
    process.exit(1);
  });
}

module.exports = app;
