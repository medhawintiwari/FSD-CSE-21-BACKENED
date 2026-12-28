const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    rollNo: { type: Number, required: [true, "Roll number is required"], unique: true },
    age: { type: Number, required: true, min: 15, max: 100 },
    branch: { type: String, required: true, trim: true },
    section: { type: String, default: "CSE-21", trim: true },
    email: { type: String, required: true, trim: true, lowercase: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema, "students");
