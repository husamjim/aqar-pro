import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import db from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();
    const cookieStore = await cookies();

    if (userId === "guest") {
      cookieStore.delete("aqar_session");
      return NextResponse.json({ success: true, user: null });
    }

    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { password: _, ...userWithoutPassword } = user;

    // Set cookie for the switched user
    cookieStore.set("aqar_session", Buffer.from(JSON.stringify(userWithoutPassword)).toString("base64"), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
      sameSite: "lax",
    });

    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error("API Error [POST /api/auth/switch]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
