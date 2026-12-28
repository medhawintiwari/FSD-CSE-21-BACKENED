const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = Number(process.env.PORT) || 3011;
const DB_URL = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(express.json());

const learnerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    rollNumber: { type: Number, required: true, unique: true },
    age: { type: Number, required: true, min: 15 },
    department: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Learner = mongoose.model("Learner", learnerSchema, "learners");

app.get("/status", (_req, res) => {
  res.json({
    ok: true,
    readyState: mongoose.connection.readyState,
    connected: mongoose.connection.readyState === 1
  });
});

app.get("/api/learners", async (_req, res) => {
  try {
    const records = await Learner.find().sort({ rollNumber: 1 });
    res.json({ count: records.length, records });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/learners", async (req, res) => {
  try {
    const record = await Learner.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

async function launch() {
  await mongoose.connect(DB_URL);
  console.log("Database ready:", DB_URL);
  app.listen(PORT, () => console.log(`Container API listening on ${PORT}`));
}

if (require.main === module) {
  launch().catch((err) => {
    console.error("Boot failure:", err.message);
    process.exit(1);
  });
}

module.exports = app;
