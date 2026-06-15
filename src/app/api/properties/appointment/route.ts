import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ownerId = searchParams.get("ownerId");
    const buyerId = searchParams.get("buyerId");

    const whereClause: any = {};
    if (ownerId) whereClause.ownerId = ownerId;
    if (buyerId) whereClause.buyerId = buyerId;

    const appointments = await db.viewingAppointment.findMany({
      where: whereClause,
      include: {
        buyer: {
          select: {
            name: true,
            phone: true,
            email: true,
          },
        },
        property: {
          select: {
            title: true,
            titleEn: true,
            city: true,
            region: true,
          },
        },
      },
      orderBy: {
        dateTime: "asc",
      },
    });

    return NextResponse.json({ appointments });
  } catch (error: any) {
    console.error("API Error [GET /api/properties/appointment]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { propertyId, buyerId, ownerId, dateTime, message } = await request.json();

    if (!propertyId || !buyerId || !ownerId || !dateTime) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const appointment = await db.viewingAppointment.create({
      data: {
        propertyId,
        buyerId,
        ownerId,
        dateTime: new Date(dateTime),
        message,
        status: "PENDING",
      },
    });

    try {
      // Fetch details asynchronously to send notifications
      const [buyer, owner, property] = await Promise.all([
        db.user.findUnique({ where: { id: buyerId } }),
        db.user.findUnique({ where: { id: ownerId } }),
        db.property.findUnique({ where: { id: propertyId } }),
      ]);

      if (buyer && owner && property) {
        const { notifyViewingAppointment } = await import("@/lib/notifications");
        // Trigger notification (doesn't block response)
        notifyViewingAppointment(appointment, buyer, owner, property).catch((err) =>
          console.error("Failed to dispatch appointment notification:", err)
        );
      }
    } catch (err) {
      console.error("Error querying relation details for notification:", err);
    }

    return NextResponse.json({ success: true, appointment });
  } catch (error: any) {
    console.error("API Error [POST /api/properties/appointment]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const updated = await db.viewingAppointment.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ success: true, appointment: updated });
  } catch (error: any) {
    console.error("API Error [PUT /api/properties/appointment]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
