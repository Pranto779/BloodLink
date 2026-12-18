import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { db } from "@/lib/mongodb";

export const USER_ROLES = [
  "donor",
  "volunteer",
  "admin",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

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
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },

      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },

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