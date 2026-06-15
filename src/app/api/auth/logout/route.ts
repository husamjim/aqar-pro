import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("aqar_session");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API Error [POST /api/auth/logout]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
