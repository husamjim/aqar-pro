import { NextResponse } from "next/server";
import db from "@/lib/db";

// GET — get all pending city suggestions
export async function GET() {
  try {
    const suggestions = await db.citySuggestion.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ suggestions });
  } catch (error: any) {
    console.error("API Error [GET /api/cities/suggest]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

// POST — submit a city suggestion
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cityName, cityNameEn, userId } = body;

    if (!cityName) {
      return NextResponse.json(
        { error: "cityName is required" },
        { status: 400 }
      );
    }

    const suggestion = await db.citySuggestion.create({
      data: {
        cityName,
        cityNameEn: cityNameEn || cityName,
        userId: userId || null,
        status: "PENDING",
      },
    });

    try {
      let suggesterName = "مالك عقار";
      if (userId) {
        const user = await db.user.findUnique({ where: { id: userId } });
        if (user) suggesterName = user.name;
      }

      const { notifyCitySuggestion } = await import("@/lib/notifications");
      notifyCitySuggestion(cityName, cityNameEn || cityName, suggesterName).catch((err) =>
        console.error("Failed to notify admin of city suggestion:", err)
      );
    } catch (err) {
      console.error("Error sending city suggestion notification:", err);
    }

    return NextResponse.json({ success: true, suggestion });
  } catch (error: any) {
    console.error("API Error [POST /api/cities/suggest]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

// PUT — approve or reject suggestion (admin)
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body; // status: "APPROVED" | "REJECTED"

    if (!id || !status) {
      return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
    }

    const updated = await db.citySuggestion.update({
      where: { id },
      data: { status },
    });

    // If approved, add to cities table
    if (status === "APPROVED") {
      await db.cityRegion.create({
        data: {
          cityName: updated.cityName,
          cityNameEn: updated.cityNameEn,
          regions: "[]",
        },
      });
    }

    return NextResponse.json({ success: true, suggestion: updated });
  } catch (error: any) {
    console.error("API Error [PUT /api/cities/suggest]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
