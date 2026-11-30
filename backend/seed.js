import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import { AdminUser, SiteSettings } from "./models/index.js";

async function seed() {
  await connectDB();

  const email = process.env.ADMIN_EMAIL || "admin@somalilandexam.com";
  const plainPassword = process.env.ADMIN_PASSWORD;

  if (!plainPassword) {
    console.error("Set ADMIN_PASSWORD in backend/.env before running seed.");
    process.exit(1);
  }

  const existing = await AdminUser.findOne({ email: email.toLowerCase() });
  if (!existing) {
    const passwordHash = await bcrypt.hash(plainPassword, 12);
    await AdminUser.create({
      email: email.toLowerCase(),
      passwordHash,
      name: "SomalilandExam Admin",
    });
    console.log(`Admin user created for ${email}`);
  } else {
    console.log("Admin user already exists.");
  }

  const settings = await SiteSettings.findOne();
  if (!settings) {
    await SiteSettings.create({});
    console.log("Default SiteSettings initialized.");
  }

  process.exit(0);
}

seed();