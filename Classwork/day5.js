// Day 5: Reading student.json with async/await (works in both Node.js and browser)
const fs = require("fs/promises");
const path = require("path");

async function getStudents() {
  try {
    const filePath = path.join(__dirname, "student.json");
    const raw = await fs.readFile(filePath, "utf8");
    const data = JSON.parse(raw);

    console.log(`Loaded ${data.students.length} students:`);
    data.students.forEach((student) => {
      console.log(`ID: ${student.id}, Name: ${student.name}, Age: ${student.age}`);
    });
  } catch (error) {
    console.error("Error loading student.json:", error.message);
  }
}

getStudents();
