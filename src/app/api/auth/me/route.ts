import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import db from "@/lib/db";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("aqar_session");

    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ user: null });
    }

    // Decode session details
    const sessionData = JSON.parse(
      Buffer.from(sessionCookie.value, "base64").toString("utf-8")
    );

    if (!sessionData.id) {
      return NextResponse.json({ user: null });
    }

    // Query database to get fresh user info
    const user = await db.user.findUnique({
      where: { id: sessionData.id },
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
        city: true,
      },
    });

    if (!user) {
      // Clear cookie if user not found in database anymore
      cookieStore.delete("aqar_session");
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("API Error [GET /api/auth/me]:", error);
    return NextResponse.json({ user: null });
  }
}
