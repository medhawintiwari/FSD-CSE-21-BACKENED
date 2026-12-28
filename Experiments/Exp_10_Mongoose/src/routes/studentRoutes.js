const express = require("express");
const {
  listStudents,
  getStudentById,
  addStudent,
  modifyStudent,
  removeStudent
} = require("../controllers/studentController");

const router = express.Router();

router.route("/").get(listStudents).post(addStudent);
router.route("/:id").get(getStudentById).put(modifyStudent).delete(removeStudent);

module.exports = router;
