require("dotenv").config();
const app = require("./app");
const { connectDatabase } = require("./config/db");

const PORT = Number(process.env.PORT) || 3010;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

async function startServer() {
  await connectDatabase(MONGO_URI);
  app.listen(PORT, () => {
    console.log(`Experiment 10 MVC API running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Startup error:", err.message);
  process.exit(1);
});
