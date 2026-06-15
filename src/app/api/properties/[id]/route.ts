import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const property = await db.property.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isVerified: true,
            badgeType: true,
            rating: true,
          },
        },
        auction: true,
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 }
      );
    }

    // Increment view count asynchronously
    await db.property.update({
      where: { id },
      data: { viewsCount: { increment: 1 } },
    });

    return NextResponse.json({ property });
  } catch (error: any) {
    console.error("API Error [GET /api/properties/[id]]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updatedProperty = await db.property.update({
      where: { id },
      data: body,
    });

    return NextResponse.json({ success: true, property: updatedProperty });
  } catch (error: any) {
    console.error("API Error [PUT /api/properties/[id]]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Delete related offers first
    await db.offer.deleteMany({ where: { propertyId: id } });
    
    // Delete related auction if exists
    await db.auction.deleteMany({ where: { propertyId: id } });

    // Delete related appointments
    await db.viewingAppointment.deleteMany({ where: { propertyId: id } });

    await db.property.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("API Error [DELETE /api/properties/[id]]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
