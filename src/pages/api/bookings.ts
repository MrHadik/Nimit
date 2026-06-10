// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import connectMongoDB from "@/lib/mongodb";
import BookingModel from "@/models/BookingModel";
import { getSession } from "@/lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectMongoDB();

    switch (req.method) {
      case "GET":
        // The calendar is publicly viewable, so reads are unauthenticated.
        await handleGetRequest(req, res);
        break;

      case "POST":
      case "DELETE":
        // Mutations require an authenticated admin.
        if (!getSession(req)) {
          res.status(401).json({ error: "Unauthorized", success: false });
          return;
        }
        if (req.method === "POST") {
          await handlePostRequest(req, res);
        } else {
          await handleDeleteRequest(req, res);
        }
        break;

      default:
        res.status(405).json({ error: "Method not allowed", success: false });
        break;
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error", success: false });
  }
}

async function handleGetRequest(req: NextApiRequest, res: NextApiResponse) {
  try {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // Current month (1-12)

    // Get the first day of the current month
    const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).toISOString().split("T")[0];

    // Check if today is the 1st of the month (start of a new month)
    if (currentDate.getDate() === 1) {
      // Delete all one-time bookings from the last month
      await BookingModel.deleteMany({
        date: { $lt: firstDayOfMonth }, // Only delete records from previous months
        repeatEveryYear: false,
        repeatEveryWeek: null,
      });

      console.log("Old one-time bookings deleted for the new month.");
    }

    // Fetch all bookings
    const bookings = await BookingModel.find({});

    // Process bookings
    const formattedBookings: Record<string, { morning: boolean; evening: boolean }> = {};
    bookings.forEach((booking) => {
      const { date, morning, evening, repeatEveryYear, repeatEveryWeek } = booking;
      const [month, day] = date.split("-");

      if (repeatEveryYear) {
        // Add yearly recurring booking
        const thisYearDate = `${currentYear}-${month}-${day}`;
        formattedBookings[thisYearDate] = { morning, evening };
      } else if (repeatEveryWeek) {
        // Add weekly recurring booking for every matching weekday in the current month
        const startDate = new Date(currentYear, currentMonth - 1, 1);
        while (startDate.getMonth() + 1 === currentMonth) {
          if (startDate.toLocaleDateString("en-US", { weekday: "long" }) === repeatEveryWeek) {
            const formattedDate = `${currentYear}-${String(currentMonth).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;
            formattedBookings[formattedDate] = { morning, evening };
          }
          startDate.setDate(startDate.getDate() + 1);
        }
      } else {
        // Add one-time booking
        formattedBookings[date] = { morning, evening };
      }
    });

    return res.json(formattedBookings);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error fetching bookings" });
  }
}

async function handlePostRequest(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { date, morning, evening, repeatEveryYear, repeatEveryWeek } = req.body;

    if (!date || typeof date !== "string") {
      return res.status(400).json({ message: "A valid date is required" });
    }

    // Save new booking
    const newBooking = new BookingModel({ date, morning, evening, repeatEveryYear, repeatEveryWeek });
    await newBooking.save();

    return res.json({ message: "Booking saved successfully!" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error saving booking" });
  }
}

async function handleDeleteRequest(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ error: "Date is required" });
    }
    await BookingModel.deleteOne({ date });
    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error deleting booking" });
  }
}
