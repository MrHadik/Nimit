import type { NextApiRequest, NextApiResponse } from "next";
import bcrypt from "bcryptjs";
import connectMongoDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { signSession, setSessionCookie } from "@/lib/auth";
import { handleApiError, sendError } from "@/lib/api-response";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    sendError(res, 405, "Method not allowed");
    return;
  }

  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || !password) {
      sendError(res, 400, "Email and password are required");
      return;
    }

    await connectMongoDB();
    const admin = await Admin.findOne({ email });

    // Always run a compare to avoid leaking whether the email exists via timing.
    const passwordHash = admin?.passwordHash || "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv";
    const valid = await bcrypt.compare(password, passwordHash);

    if (!admin || !valid) {
      sendError(res, 401, "Invalid email or password");
      return;
    }

    const token = signSession({ sub: admin._id.toString(), email: admin.email });
    setSessionCookie(res, token);
    res.status(200).json({ user: { id: admin._id.toString(), email: admin.email }, success: true });
  } catch (error) {
    handleApiError(res, error);
  }
}
