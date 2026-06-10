// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import connectMongoDB from "@/lib/mongodb";
import Users from "@/models/Users";
import { requireAuth } from "@/lib/auth";
import { handleApiError, sendError } from "@/lib/api-response";
import { str, bool } from "@/lib/validation";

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
    const oneUser = await Users.findById(id as string);
    if (oneUser == null) {
      sendError(res, 404, "User not found");
      return;
    }
    res.status(200).json({ oneUser, success: true });
  } else if (req.query.active === "true") {
    const allUser = await Users.find({ isActive: true });
    res.status(200).json({ allUser, success: true });
  } else if (req.query.active === "false") {
    const allUser = await Users.find({ isActive: false });
    res.status(200).json({ allUser, success: true });
  } else {
    const allUser = await Users.find();
    res.status(200).json({ allUser, success: true });
  }
}

async function handlePostRequest(req: NextApiRequest, res: NextApiResponse) {
  const createdUsers = await Users.create({
    grNumber: ((await Users.findOne().sort({ _id: -1 }))?.grNumber || 0) + 1,
    name: str(req.body.name, "name", { uppercase: true }),
    oldejHome: str(req.body.oldejHome, "oldejHome", { uppercase: true }),
    isActive: bool(req.body.isActive, "isActive", true),
    medicines: Array.isArray(req.body.medicines) ? req.body.medicines : [],
    notes: str(req.body.notes, "notes", { required: false, uppercase: true }),
  });
  res.status(201).json({ createdUsers, success: true });
}

async function handlePutRequest(req: NextApiRequest, res: NextApiResponse) {
  const id = str(req.body._id, "_id");
  const updatedMedicine = await Users.findByIdAndUpdate(id, {
    name: str(req.body.name, "name", { uppercase: true }),
    oldejHome: str(req.body.oldejHome, "oldejHome", { uppercase: true }),
    isActive: bool(req.body.isActive, "isActive", true),
    medicines: Array.isArray(req.body.medicines) ? req.body.medicines : [],
    notes: str(req.body.notes, "notes", { required: false, uppercase: true }),
  });
  res.status(200).json({ updatedMedicine, success: true });
}

async function handleDeleteRequest(req: NextApiRequest, res: NextApiResponse) {
  if (req.query._id) {
    const id = Array.isArray(req.query._id) ? req.query._id[0] : req.query._id;
    const deleteUsers = await Users.findOneAndDelete({ _id: id as string });
    if (deleteUsers == null) {
      sendError(res, 404, "Users not found");
      return;
    }
    res.status(200).json({ deleteUsers, success: true });
  } else {
    sendError(res, 400, "Please provide _id for deletion");
  }
}

export default requireAuth(handler);
