// Run in mongosh: mongosh --file mongosh_commands.js
const studentDb = db.getSiblingDB("studentDB");

// Insert 5 student documents
studentDb.students.insertMany([
  { name: "Aarav Sharma", age: 19, course: "B.Tech CSE", rollNo: 101 },
  { name: "Priya Verma", age: 21, course: "B.Tech IT", rollNo: 102 },
  { name: "Rohan Das", age: 22, course: "BCA", rollNo: 103 },
  { name: "Ananya Iyer", age: 20, course: "B.Tech ECE", rollNo: 104 },
  { name: "Kabir Singh", age: 23, course: "MCA", rollNo: 105 }
]);

// Find students older than 20
print("Students older than 20:");
printjson(studentDb.students.find({ age: { $gt: 20 } }).toArray());

// Update one student's age
studentDb.students.updateOne({ name: "Aarav Sharma" }, { $set: { age: 20 } });

// Delete one student
studentDb.students.deleteOne({ rollNo: 105 });

print("Remaining records:");
printjson(studentDb.students.find().toArray());
