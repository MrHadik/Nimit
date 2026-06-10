import type { NextApiRequest, NextApiResponse } from "next";
import connectMongoDB from "@/lib/mongodb";
import Users from "@/models/Users";
import generateUsersMedicinesPdf from "@/lib/createPDF";
import getName from "@/lib/getName";
import { requireAuth } from "@/lib/auth";
import { handleApiError, sendError } from "@/lib/api-response";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== "GET") {
      sendError(res, 405, "Method not allowed");
      return;
    }

    await connectMongoDB();

    if (req.query.oldejHome && req.query.oldejHome !== "") {
      const oldejHomeName = Array.isArray(req.query.oldejHome) ? req.query.oldejHome[0] : req.query.oldejHome;
      const usersData = await Users.find({ isActive: true, oldejHome: oldejHomeName });

      if (usersData && usersData.length !== 0) {
        const oldejHome = getName(oldejHomeName);
        const pdf = await generateUsersMedicinesPdf(usersData, oldejHome);
        const pdfBuffer = Buffer.from(pdf);

        res.setHeader("Content-Disposition", `attachment; filename="${oldejHome}.pdf"`);
        res.setHeader("Content-Type", "application/pdf");
        res.status(200).end(pdfBuffer);
        return;
      }

      sendError(res, 404, "Oldej Home not found");
      return;
    }

    const usersData = await Users.find({ isActive: true });
    const oldejHome = getName("All Users");
    const pdf = await generateUsersMedicinesPdf(usersData, oldejHome);
    const pdfBuffer = Buffer.from(pdf);

    res.setHeader("Content-Disposition", `attachment; filename="${oldejHome}.pdf"`);
    res.setHeader("Content-Type", "application/pdf");
    res.status(200).end(pdfBuffer);
  } catch (error) {
    handleApiError(res, error);
  }
}

export default requireAuth(handler);
