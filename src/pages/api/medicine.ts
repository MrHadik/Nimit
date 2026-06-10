// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import connectMongoDB from "@/lib/mongodb";
import Medicine from "@/models/Medicine";
import Users from "@/models/Users";
import { requireAuth } from "@/lib/auth";
import { handleApiError, sendError } from "@/lib/api-response";
import { str, bool, num } from "@/lib/validation";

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
  if (req.query._id) {
    const id = Array.isArray(req.query._id) ? req.query._id[0] : req.query._id;
    const oneMedicine = await Medicine.findById(id as string);
    if (oneMedicine == null) {
      sendError(res, 404, "Medicine not found");
      return;
    }
    res.status(200).json({ oneMedicine, success: true });
  } else if (req.query.status) {
    const tabletQuantities: Record<string, number> = {};
    const rawMedicines = await Users.find({ isActive: true });
    rawMedicines.forEach((user) => {
      user.medicines.forEach((medicine: { medicineName: string; quantity: string }) => {
        const { medicineName, quantity } = medicine;
        tabletQuantities[medicineName] = (tabletQuantities[medicineName] || 0) + parseInt(quantity, 10);
      });
    });

    const formattedQuantities = Object.keys(tabletQuantities).map((medicineName, index) => ({
      id: index + 1,
      medicineName,
      quantity: tabletQuantities[medicineName],
      isStar: false,
    }));
    res.status(200).json({ Medicines: formattedQuantities, success: true });
  } else {
    const allMedicines = await Medicine.find();
    res.status(200).json({ Medicines: allMedicines, success: true });
  }
}

async function handlePostRequest(req: NextApiRequest, res: NextApiResponse) {
  const createdMedicine = await Medicine.create({
    medicineName: str(req.body.medicineName, "medicineName", { uppercase: true }),
    isStar: bool(req.body.isStar, "isStar", false),
    inStock: num(req.body.inStock, "inStock", { required: false }),
    notes: str(req.body.notes, "notes", { required: false }),
  });
  res.status(201).json({ createdMedicine, success: true });
}

async function handlePutRequest(req: NextApiRequest, res: NextApiResponse) {
  const id = str(req.body._id, "_id");
  const updatedMedicine = await Medicine.findByIdAndUpdate(id, {
    medicineName: str(req.body.medicineName, "medicineName", { uppercase: true }),
    isStar: bool(req.body.isStar, "isStar", false),
    inStock: num(req.body.inStock, "inStock", { required: false }),
    notes: str(req.body.notes, "notes", { required: false }),
  });
  res.status(200).json({ updatedMedicine, success: true });
}

async function handleDeleteRequest(req: NextApiRequest, res: NextApiResponse) {
  if (req.query._id) {
    const id = Array.isArray(req.query._id) ? req.query._id[0] : req.query._id;
    const deletedMedicine = await Medicine.findOneAndDelete({ _id: id as string });
    if (deletedMedicine == null) {
      sendError(res, 404, "Medicine not found");
      return;
    }
    res.status(200).json({ deletedMedicine, success: true });
  } else {
    sendError(res, 400, "Please provide _id for deletion");
  }
}

export default requireAuth(handler);
