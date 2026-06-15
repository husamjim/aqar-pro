import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const cities = await db.cityRegion.findMany({
      orderBy: { cityName: "asc" },
    });
    return NextResponse.json({ cities });
  } catch (error: any) {
    console.error("API Error [GET /api/cities]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cityName, cityNameEn, regions } = body;

    if (!cityName || !cityNameEn) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newCity = await db.cityRegion.create({
      data: {
        cityName,
        cityNameEn,
        regions: typeof regions === "string" ? regions : JSON.stringify(regions || []),
      },
    });

    return NextResponse.json({ success: true, city: newCity });
  } catch (error: any) {
    console.error("API Error [POST /api/cities]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, cityName, cityNameEn, regions } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing city id" }, { status: 400 });
    }

    const updatedCity = await db.cityRegion.update({
      where: { id },
      data: {
        cityName,
        cityNameEn,
        regions: typeof regions === "string" ? regions : JSON.stringify(regions || []),
      },
    });

    return NextResponse.json({ success: true, city: updatedCity });
  } catch (error: any) {
    console.error("API Error [PUT /api/cities]:", error);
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
        { error: "Missing id parameter" },
        { status: 400 }
      );
    }

    await db.cityRegion.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("API Error [DELETE /api/cities]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
