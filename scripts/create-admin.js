/**
 * Seed (or update) the admin user used to log in to Nimit.
 *
 * Usage:
 *   MONGODB_URL="mongodb+srv://..." node scripts/create-admin.js <email> <password>
 *
 * If the email already exists, its password is updated.
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function main() {
  const [, , emailArg, passwordArg] = process.argv;
  const email = (emailArg || "").trim().toLowerCase();
  const password = passwordArg || "";

  if (!email || !password) {
    console.error("Usage: MONGODB_URL=... node scripts/create-admin.js <email> <password>");
    process.exit(1);
  }

  const url = process.env.MONGODB_URL;
  if (!url) {
    console.error("MONGODB_URL environment variable is not set");
    process.exit(1);
  }

  await mongoose.connect(url);

  const adminSchema = new mongoose.Schema(
    {
      email: { type: String, unique: true, required: true, lowercase: true, trim: true },
      passwordHash: { type: String, required: true },
    },
    { timestamps: true }
  );
  const Admin = mongoose.models.Admin || mongoose.model("Admin", adminSchema);

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.findOneAndUpdate({ email }, { email, passwordHash }, { upsert: true, new: true });

  console.log(`Admin user "${email}" created/updated successfully.`);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
