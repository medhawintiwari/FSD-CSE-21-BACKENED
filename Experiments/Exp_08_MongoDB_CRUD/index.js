import { MongoClient } from "mongodb";

const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = "studentDB";
const COLLECTION = "students";
const TAG = "exp8_demo";

async function runCrudOperations() {
  const client = new MongoClient(URI);

  try {
    await client.connect();
    console.log("Connected to MongoDB:", URI);

    const collection = client.db(DB_NAME).collection(COLLECTION);

    // Clear previous demo batch so repeated runs stay consistent
    await collection.deleteMany({ batch: TAG });

    // 1. CREATE - Insert 5 students
    const sampleStudents = [
      { rollNo: 101, name: "Aarav Sharma", age: 19, course: "B.Tech CSE", batch: TAG },
      { rollNo: 102, name: "Priya Verma", age: 21, course: "B.Tech IT", batch: TAG },
      { rollNo: 103, name: "Rohan Das", age: 22, course: "BCA", batch: TAG },
      { rollNo: 104, name: "Ananya Iyer", age: 20, course: "B.Tech ECE", batch: TAG },
      { rollNo: 105, name: "Kabir Singh", age: 23, course: "MCA", batch: TAG }
    ];
    const insertRes = await collection.insertMany(sampleStudents);
    console.log(`\n1. Inserted ${insertRes.insertedCount} student documents.`);

    // 2. READ - Query students older than 20
    const seniors = await collection.find({ age: { $gt: 20 }, batch: TAG }).toArray();
    console.log("\n2. Students with age > 20:");
    console.table(seniors.map(({ rollNo, name, age, course }) => ({ rollNo, name, age, course })));

    // 3. UPDATE - Change Aarav Sharma's age using $set
    const updateRes = await collection.updateOne(
      { name: "Aarav Sharma", batch: TAG },
      { $set: { age: 20 } }
    );
    console.log(`\n3. Updated Aarav Sharma (matched: ${updateRes.matchedCount}, modified: ${updateRes.modifiedCount}).`);

    // 4. DELETE - Remove Kabir Singh (rollNo: 105)
    const deleteRes = await collection.deleteOne({ rollNo: 105, batch: TAG });
    console.log(`\n4. Deleted rollNo 105 (deletedCount: ${deleteRes.deletedCount}).`);

    const finalDocs = await collection.find({ batch: TAG }).toArray();
    console.log("\nFinal documents in studentDB.students:");
    console.table(finalDocs.map(({ rollNo, name, age, course }) => ({ rollNo, name, age, course })));
  } catch (err) {
    console.error("MongoDB CRUD failed:", err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

runCrudOperations();
