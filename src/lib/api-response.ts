import type { NextApiResponse } from "next";
import { ValidationError } from "./validation";

// Send a clean error response. Never leak raw error/stack objects to clients.
export function sendError(res: NextApiResponse, status: number, message: string): void {
  res.status(status).json({ error: message, success: false });
}

// Centralized catch handler for API routes: maps validation errors to 400,
// duplicate-key errors to 409 (preserving the `code` the UI checks for),
// and everything else to a generic 500 while logging the detail server-side.
export function handleApiError(res: NextApiResponse, error: unknown): void {
  if (error instanceof ValidationError) {
    sendError(res, 400, error.message);
    return;
  }

  if (error && typeof error === "object" && (error as { code?: number }).code === 11000) {
    res.status(409).json({ error: "Record already exists", code: 11000, success: false });
    return;
  }

  console.error(error);
  sendError(res, 500, "Internal server error");
}
