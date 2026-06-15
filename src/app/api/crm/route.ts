import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const officeId = searchParams.get("officeId");

    if (!officeId) {
      return NextResponse.json(
        { error: "Missing officeId parameter" },
        { status: 400 }
      );
    }

    const leads = await db.crmLead.findMany({
      where: { officeId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ leads });
  } catch (error: any) {
    console.error("API Error [GET /api/crm]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { officeId, name, email, phone, type, stage, value, commission, notes, tasks } = body;

    if (!officeId || !name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newLead = await db.crmLead.create({
      data: {
        officeId,
        name,
        email,
        phone,
        type: type || "LEAD",
        stage: stage || "NEW",
        value: parseFloat(value || "0"),
        commission: parseFloat(commission || "0"),
        notes,
        tasks: tasks || "[]",
      },
    });

    return NextResponse.json({ success: true, lead: newLead });
  } catch (error: any) {
    console.error("API Error [POST /api/crm]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, stage, notes, tasks, value, commission } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Missing lead id" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (stage !== undefined) updateData.stage = stage;
    if (notes !== undefined) updateData.notes = notes;
    if (tasks !== undefined) updateData.tasks = tasks;
    if (value !== undefined) updateData.value = parseFloat(value);
    if (commission !== undefined) updateData.commission = parseFloat(commission);

    const updatedLead = await db.crmLead.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, lead: updatedLead });
  } catch (error: any) {
    console.error("API Error [PUT /api/crm]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
