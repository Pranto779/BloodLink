import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGO_URI;

if (!uri) {
  throw new Error("MONGO_URI environment variable is not set");
}

declare global {
  // eslint-disable-next-line no-var
  var _bloodlinkMongoClient: MongoClient | undefined;
}

export const mongoClient =
  global._bloodlinkMongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  global._bloodlinkMongoClient = mongoClient;
}

export const db: Db = (await mongoClient.connect()).db("BloodLink");
