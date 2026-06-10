// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import connectMongoDB from "@/lib/mongodb";
import Pect from "@/models/Pect";
import { requireAuth } from "@/lib/auth";
import { handleApiError, sendError } from "@/lib/api-response";
import { str, num } from "@/lib/validation";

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

async function handleGetRequest(_req: NextApiRequest, res: NextApiResponse) {
  const records = await Pect.find().sort({ _id: -1 });
  const balance = records.reduce((sum, record) => sum + record.amount, 0);
  res.status(200).json({ records, balance, success: true });
}

async function handlePostRequest(req: NextApiRequest, res: NextApiResponse) {
  const createdRecord = await Pect.create({
    date: str(req.body.date, "date"),
    message: str(req.body.message, "message", { required: false }),
    amount: num(req.body.amount, "amount"),
    lastBalance: num(req.body.lastBalance, "lastBalance", { required: false }),
  });
  res.status(201).json({ createdRecord, success: true });
}

async function handleDeleteRequest(req: NextApiRequest, res: NextApiResponse) {
  if (req.query._id) {
    const id = Array.isArray(req.query._id) ? req.query._id[0] : req.query._id;
    const deleteRecord = await Pect.findOneAndDelete({ _id: id as string });
    if (deleteRecord == null) {
      sendError(res, 404, "Record not found");
      return;
    }
    res.status(200).json({ deleteRecord, success: true });
  } else if (req.query.clear) {
    const deleteRecord = await Pect.deleteMany({});
    res.status(200).json({ deleteRecord, success: true });
  } else {
    sendError(res, 400, "Please provide _id for deletion");
  }
}

export default requireAuth(handler);
