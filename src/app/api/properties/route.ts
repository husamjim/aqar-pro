import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "";
    const type = searchParams.get("type") || "";
    const status = searchParams.get("status") || "";
    const minPrice = parseFloat(searchParams.get("minPrice") || "0");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "9999999999");
    const minArea = parseFloat(searchParams.get("minArea") || "0");
    const maxArea = parseFloat(searchParams.get("maxArea") || "9999999999");
    const rooms = parseInt(searchParams.get("rooms") || "0");
    const bathrooms = parseInt(searchParams.get("bathrooms") || "0");
    const isFeatured = searchParams.get("isFeatured") === "true";

    const approvedParam = searchParams.get("approved");
    const whereClause: any = {
      price: { gte: minPrice, lte: maxPrice },
      area: { gte: minArea, lte: maxArea },
    };

    if (approvedParam === "false") {
      whereClause.isApproved = false;
    } else if (approvedParam === "all") {
      // Show all properties
    } else {
      whereClause.isApproved = true;
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { titleEn: { contains: search } },
        { description: { contains: search } },
        { descriptionEn: { contains: search } },
      ];
    }

    if (city) {
      whereClause.city = city;
    }
    if (type) {
      whereClause.type = type;
    }
    if (status) {
      whereClause.status = status;
    }
    if (rooms > 0) {
      whereClause.rooms = rooms;
    }
    if (bathrooms > 0) {
      whereClause.bathrooms = bathrooms;
    }
    if (isFeatured) {
      whereClause.isFeatured = true;
    }

    const properties = await db.property.findMany({
      where: whereClause,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ properties });
  } catch (error: any) {
    console.error("API Error [GET /api/properties]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      titleEn,
      description,
      descriptionEn,
      price,
      area,
      rooms,
      bathrooms,
      type,
      status,
      isFurnished,
      photos,
      videoUrl,
      virtualTourUrl,
      city,
      region,
      ownerId,
    } = body;

    if (!title || !price || !area || !ownerId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newProperty = await db.property.create({
      data: {
        title,
        titleEn: titleEn || title,
        description,
        descriptionEn: descriptionEn || description,
        price: parseFloat(price),
        area: parseFloat(area),
        rooms: parseInt(rooms || "0"),
        bathrooms: parseInt(bathrooms || "0"),
        type,
        status,
        isFurnished: !!isFurnished,
        photos: photos || JSON.stringify(["https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80"]),
        videoUrl,
        virtualTourUrl,
        city,
        region,
        ownerId,
      },
    });

    return NextResponse.json({ success: true, property: newProperty });
  } catch (error: any) {
    console.error("API Error [POST /api/properties]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
