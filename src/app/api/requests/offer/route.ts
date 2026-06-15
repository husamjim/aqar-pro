import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { propertyId, requestId, price, message } = body;

    if (!propertyId || !requestId || !price || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newOffer = await db.offer.create({
      data: {
        propertyId,
        requestId,
        price: parseFloat(price),
        message,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, offer: newOffer });
  } catch (error: any) {
    console.error("API Error [POST /api/requests/offer]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
