// lib/mongodb-connection.ts
import { MongoClient } from "mongodb";

declare global {
  var mongoClientPromise: Promise<MongoClient> | undefined;
}

if (!process.env.DATABASE_URI) {
  throw new Error("DATABASE_URI is not defined");
}

let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  // In development, use a global variable to preserve connection
  if (!global.mongoClientPromise) {
    const client = new MongoClient(process.env.DATABASE_URI);
    global.mongoClientPromise = client.connect();
  }
  clientPromise = global.mongoClientPromise;
} else {
  // In production, use module-scoped variable
  const client = new MongoClient(process.env.DATABASE_URI);
  clientPromise = client.connect();
}

export default clientPromise;
