import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";

let mongoClient: MongoClient | null = null;
let mongoCheckpointer: MongoDBSaver | null = null;

export async function getCheckpointer(): Promise<MongoDBSaver> {
  if (mongoCheckpointer) return mongoCheckpointer;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  mongoClient = new MongoClient(uri);
  await mongoClient.connect();

  mongoCheckpointer = new MongoDBSaver({
    client: mongoClient,
    dbName: process.env.MONGODB_DB_NAME ?? "ai_interviewer",
  });

  return mongoCheckpointer;
}

export async function closeMongoCheckpointer(): Promise<void> {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    mongoCheckpointer = null;
  }
}
