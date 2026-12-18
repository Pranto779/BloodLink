import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const mongoClient = new MongoClient(process.env.MONGO_URI!);

const db = mongoClient.db("BloodLink");

export const auth = betterAuth({
  database: mongodbAdapter(db),

  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",

  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  user: {
    additionalFields: {
      bloodGroup: {
        type: "string",
        required: true,
        input: true,
      },

      district: {
        type: "string",
        required: true,
        input: true,
      },

      districtId: {
        type: "string",
        required: true,
        input: true,
      },

      upazila: {
        type: "string",
        required: true,
        input: true,
      },

      upazilaId: {
        type: "string",
        required: true,
        input: true,
      },
    },
  },
});