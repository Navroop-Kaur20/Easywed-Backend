import bcrypt from "bcrypt";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";

dotenv.config();

const parseArgs = () => {
  const values = {};
  const argv = process.argv.slice(2);

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) continue;

    const rawArg = arg.slice(2);
    if (rawArg.includes("=")) {
      const [key, ...rest] = rawArg.split("=");
      values[key] = rest.join("=");
      continue;
    }

    const nextArg = argv[index + 1];
    if (nextArg && !nextArg.startsWith("--")) {
      values[rawArg] = nextArg;
      index += 1;
    }
  }

  return values;
};

const cleanValue = (value) => {
  if (typeof value !== "string") return value;
  return value.trim().replace(/^['"]|['"]$/g, "");
};

const args = parseArgs();

const username = cleanValue(args.username || process.env.npm_config_username || process.env.ADMIN_USERNAME || "admin");
const password = cleanValue(args.password || process.env.npm_config_password || process.env.ADMIN_PASSWORD || "1234567890");
const phone = cleanValue(args.phone || process.env.npm_config_phone || process.env.ADMIN_PHONE);
const role = cleanValue(args.role || process.env.npm_config_role || process.env.ADMIN_ROLE || "superadmin");
const mongoUri = process.env.MONGO_URI;

const phonePattern = /^\+91[6-9][0-9]{9}$/;

const fail = async (message) => {
  console.error(message);
  await mongoose.disconnect();
  process.exit(1);
};

const upsertAdmin = async () => {
  if (!mongoUri) {
    await fail("MONGO_URI is missing. Add it to Easywed-Backend/.env first.");
  }

  if (!phonePattern.test(phone || "")) {
    await fail(
      `Phone is required and must be a valid Indian number, for example +919876543210. Received: ${phone || "empty"}`,
    );
  }

  if (password.length < 8) {
    await fail("Password must be at least 8 characters.");
  }

  if (!["superadmin", "moderator"].includes(role)) {
    await fail('Role must be either "superadmin" or "moderator".');
  }

  await mongoose.connect(mongoUri);

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = await Admin.findOneAndUpdate(
    { username },
    {
      $set: {
        username,
        phone,
        password: hashedPassword,
        role,
      },
    },
    {
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
      upsert: true,
    },
  );

  console.log("Admin account is ready:", {
    id: admin._id.toString(),
    username: admin.username,
    phone: admin.phone,
    role: admin.role,
  });
};

upsertAdmin()
  .catch(async (error) => {
    if (error?.code === 11000) {
      console.error("Admin could not be saved because that username or phone already exists on another admin.");
    } else {
      console.error("Admin upsert failed:", error.message);
    }

    await mongoose.disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
