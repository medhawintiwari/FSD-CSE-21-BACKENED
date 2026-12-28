const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const students = [];

app.post("/addStudent", (req, res) => {
  const { name = "", rollno = "", branch = "" } = req.body;
  if (!rollno.trim() || !branch.trim()) {
    return res.status(400).send("Roll number and branch are required.");
  }

  const record = {
    id: students.length + 1,
    name: name.trim(),
    rollno: rollno.trim(),
    branch: branch.trim(),
    submittedAt: new Date().toISOString()
  };
  students.push(record);

  res.send(
    `<h2>Student Added Successfully</h2>
     <p><strong>Name:</strong> ${record.name || "N/A"}</p>
     <p><strong>Roll No:</strong> ${record.rollno}</p>
     <p><strong>Branch:</strong> ${record.branch}</p>
     <p><a href="/">Add another</a> | <a href="/students">View all (JSON)</a></p>`
  );
});

app.get("/students", (req, res) => {
  res.json(students);
});

app.listen(PORT, () => {
  console.log(`Student Form App running at http://localhost:${PORT}`);
});
