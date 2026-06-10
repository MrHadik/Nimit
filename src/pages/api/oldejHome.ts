// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import connectMongoDB from "@/lib/mongodb";
import OldejHome from "@/models/OldejHome";
import { requireAuth } from "@/lib/auth";
import { handleApiError, sendError } from "@/lib/api-response";
import { str } from "@/lib/validation";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectMongoDB();

    switch (req.method) {
      case "GET":
        await handleGetRequest(req, res);
        break;

      case "POST":
        await handlePostRequest(req, res);
        break;

      case "PUT":
        await handlePutRequest(req, res);
        break;

      case "DELETE":
        await handleDeleteRequest(req, res);
        break;

      default:
        sendError(res, 405, "Method not allowed");
        break;
    }
  } catch (error) {
    handleApiError(res, error);
  }
}

async function handleGetRequest(req: NextApiRequest, res: NextApiResponse) {
  if (req.query._id && req.query._id !== "") {
    const id = Array.isArray(req.query._id) ? req.query._id[0] : req.query._id;
    const oneUser = await OldejHome.findById(id as string);
    if (oneUser == null) {
      sendError(res, 404, "Oldej Home not found");
      return;
    }
    res.status(200).json({ oneUser, success: true });
  } else {
    const allOldejHome = await OldejHome.find();
    res.status(200).json({ allOldejHome, success: true });
  }
}

async function handlePostRequest(req: NextApiRequest, res: NextApiResponse) {
  const createdOldejHome = await OldejHome.create({
    OldejHome: str(req.body.OldejHome, "OldejHome", { uppercase: true }),
    notes: str(req.body.notes, "notes", { required: false, uppercase: true }),
  });
  res.status(201).json({ createdOldejHome, success: true });
}

async function handlePutRequest(req: NextApiRequest, res: NextApiResponse) {
  const id = str(req.body._id, "_id");
  const updatedOldejHome = await OldejHome.findByIdAndUpdate(id, {
    OldejHome: str(req.body.OldejHome, "OldejHome", { uppercase: true }),
    notes: str(req.body.notes, "notes", { required: false, uppercase: true }),
  });
  res.status(200).json({ updatedOldejHome, success: true });
}

async function handleDeleteRequest(req: NextApiRequest, res: NextApiResponse) {
  if (req.query._id) {
    const id = Array.isArray(req.query._id) ? req.query._id[0] : req.query._id;
    const deleteOldejHome = await OldejHome.findOneAndDelete({ _id: id as string });
    if (deleteOldejHome == null) {
      sendError(res, 404, "Oldej Home not found");
      return;
    }
    res.status(200).json({ deleteOldejHome, success: true });
  } else {
    sendError(res, 400, "Please provide _id for deletion");
  }
}

export default requireAuth(handler);
