import { MongoClient } from "mongodb";

const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const DATABASE_NAME = "studentDB";
const COLLECTION = "students";

async function setupStudentDb() {
  const client = new MongoClient(URI);

  try {
    await client.connect();
    console.log("Connected to MongoDB:", URI);

    const db = client.db(DATABASE_NAME);
    const matched = await db
      .listCollections({ name: COLLECTION }, { nameOnly: true })
      .toArray();

    if (matched.length === 0) {
      await db.createCollection(COLLECTION);
      console.log(`Created collection '${COLLECTION}' in database '${DATABASE_NAME}'.`);
    } else {
      console.log(`Collection '${COLLECTION}' already exists in '${DATABASE_NAME}'.`);
    }

    const allCollections = await db.listCollections().toArray();
    console.log("Current collections:", allCollections.map((c) => c.name));
  } catch (err) {
    console.error("Failed to initialize studentDB:", err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

setupStudentDb();
