import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "@/lib/auth";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ user: null, success: false });
    return;
  }
  res.status(200).json({ user: { id: session.sub, email: session.email }, success: true });
}
