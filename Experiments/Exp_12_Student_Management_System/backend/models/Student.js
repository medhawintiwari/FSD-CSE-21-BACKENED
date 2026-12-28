const mongoose = require("mongoose");

const enrolledStudentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true, unique: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    age: { type: Number, required: true, min: 15, max: 100 },
    branch: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("EnrolledStudent", enrolledStudentSchema, "enrolled_students");
