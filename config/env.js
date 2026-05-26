import dotenv from "dotenv";

dotenv.config();

const env = process.env;

const getEnv = (name) => {
  const value = env[name];
  return value === "" ? undefined : value;
};

export const {
  MONGO_URI,
  PORT = 5000,
  JWT_SECRET,
  NODE_ENV = "development",
  FRONTEND_URL = "http://localhost:5173",
  EMAIL_USERNAME,
  EMAIL_PASSWORD,
} = env;

export const TWILIO_AUTH_TOKEN = getEnv("TWILIO_AUTH_TOKEN");
export const CLOUDINARY_CLOUD_NAME = getEnv("CLOUDINARY_CLOUD_NAME");
export const CLOUDINARY_API_KEY = getEnv("CLOUDINARY_API_KEY");
export const CLOUDINARY_API_SECRET = getEnv("CLOUDINARY_API_SECRET");
export const TWILIO_SID = getEnv("TWILIO_SID") || getEnv("TWILIO_ACCOUNT_SID");
export const TWILIO_PHONE = getEnv("TWILIO_PHONE") || getEnv("TWILIO_PHONE_NUMBER");

// Log to verify env vars are loaded (remove after testing)
console.log("Env Loaded:", {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: CLOUDINARY_API_SECRET ? "[REDACTED]" : undefined,
});