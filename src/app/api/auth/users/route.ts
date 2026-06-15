import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import db from "@/lib/db";

export async function GET() {
  try {
    const users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isVerified: true,
        badgeType: true,
        rating: true,
        subscription: true,
        createdAt: true,
      },
      orderBy: {
        role: "asc",
      },
    });

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("API Error [GET /api/auth/users]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name, phone, role, city, badgeType, subscription } = body;
    const cleanEmail = email ? email.trim().toLowerCase() : "";

    if (!cleanEmail || !password || !name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    const newUser = await db.user.create({
      data: {
        email: cleanEmail,
        password,
        name,
        phone,
        role: role || "BUYER",
        city: city || "الخرطوم",
        badgeType: badgeType || "NONE",
        subscription: subscription || "FREE",
      },
    });

    const { password: _, ...userWithoutPassword } = newUser;

    // Set HTTP-Only session cookie for middleware route protection
    const cookieStore = await cookies();
    cookieStore.set("aqar_session", Buffer.from(JSON.stringify(userWithoutPassword)).toString("base64"), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
      sameSite: "lax",
    });

    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch (error: any) {
    console.error("API Error [POST /api/auth/users]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, isVerified, badgeType, role, subscription } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Missing user id" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (isVerified !== undefined) updateData.isVerified = isVerified;
    if (badgeType !== undefined) updateData.badgeType = badgeType;
    if (role !== undefined) updateData.role = role;
    if (subscription !== undefined) updateData.subscription = subscription;

    const updatedUser = await db.user.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error("API Error [PUT /api/auth/users]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Missing user id parameter" },
        { status: 400 }
      );
    }

    // Clean up relations to prevent SQLite foreign key constraint violations
    await db.propertyRequest.deleteMany({ where: { userId: id } });
    
    const properties = await db.property.findMany({ where: { ownerId: id } });
    for (const prop of properties) {
      await db.offer.deleteMany({ where: { propertyId: prop.id } });
      await db.auction.deleteMany({ where: { propertyId: prop.id } });
      await db.viewingAppointment.deleteMany({ where: { propertyId: prop.id } });
    }
    await db.property.deleteMany({ where: { ownerId: id } });
    await db.serviceProfile.deleteMany({ where: { userId: id } });
    await db.viewingAppointment.deleteMany({ where: { buyerId: id } });
    await db.viewingAppointment.deleteMany({ where: { ownerId: id } });
    await db.message.deleteMany({ where: { OR: [{ senderId: id }, { receiverId: id }] } });

    await db.user.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("API Error [DELETE /api/auth/users]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
