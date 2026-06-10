import type { NextApiRequest, NextApiResponse } from "next";
import { clearSessionCookie } from "@/lib/auth";
import { sendError } from "@/lib/api-response";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    sendError(res, 405, "Method not allowed");
    return;
  }

  clearSessionCookie(res);
  res.status(200).json({ success: true });
}
