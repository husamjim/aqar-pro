import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import db from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = email ? email.trim().toLowerCase() : "";

    const user = await db.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    // Set HTTP-Only session cookie for middleware route protection
    const cookieStore = await cookies();
    cookieStore.set("aqar_session", Buffer.from(JSON.stringify(userWithoutPassword)).toString("base64"), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
      sameSite: "lax",
    });

    return NextResponse.json({ user: userWithoutPassword });
  } catch (error: any) {
    console.error("API Error [POST /api/auth/login]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

