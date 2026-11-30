import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI as string;

const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
};

if (!globalForMongo._mongoClient) {
  globalForMongo._mongoClient = new MongoClient(uri);
  globalForMongo._mongoClient.connect().catch(console.error);
}

const client = globalForMongo._mongoClient;
const db = client.db("mentorLagbeDB");

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL:
    process.env.BETTER_AUTH_URL ||
    "https://mentor-lagbe-client-site-pink.vercel.app",
  trustedOrigins: [
    "http://localhost:3000",
    "https://mentor-lagbe-client-site-pink.vercel.app",
    "https://*.vercel.app",
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
      },
    },
  },
});