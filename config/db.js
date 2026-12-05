const { MongoClient } = require("mongodb");
let db;
async function connectDB() {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  db = client.db(process.env.DB_NAME);
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("notes").createIndex({ owner: 1 });
  console.log("MongoDB connected successfully");
}
function getDB() {
  return db;
}
module.exports = { connectDB, getDB };