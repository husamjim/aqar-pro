import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createBackup, listBackups, deleteBackup, restoreBackup } from "@/lib/dbBackup";

// Security helper: verify admin or maintenance role using session cookie
async function verifyAdmin() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("aqar_session");
    
    if (!sessionCookie || !sessionCookie.value) {
      return false;
    }

    const user = JSON.parse(Buffer.from(sessionCookie.value, "base64").toString("utf-8"));
    return user.role === "ADMIN" || user.role === "MAINTENANCE";
  } catch {
    return false;
  }
}

/**
 * GET - Lists all available backups
 */
export async function GET() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const backups = await listBackups();
    return NextResponse.json({ backups });
  } catch (error: any) {
    console.error("Backup list error:", error);
    return NextResponse.json(
      { error: "Failed to list backups", message: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST - Triggers a new database backup creation
 */
export async function POST() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const filename = await createBackup();
    return NextResponse.json({ success: true, filename });
  } catch (error: any) {
    console.error("Backup creation error:", error);
    return NextResponse.json(
      { error: "Backup creation failed", message: error.message },
      { status: 500 }
    );
  }
}

/**
 * PUT - Restores a specific backup file
 */
export async function PUT(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { filename } = await request.json();
    if (!filename) {
      return NextResponse.json({ error: "filename parameter is required" }, { status: 400 });
    }

    await restoreBackup(filename);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Backup restore error:", error);
    return NextResponse.json(
      { error: "Restore failed", message: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Deletes a specific backup file
 */
export async function DELETE(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get("filename");

    if (!filename) {
      return NextResponse.json({ error: "filename parameter is required" }, { status: 400 });
    }

    const deleted = await deleteBackup(filename);
    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    console.error("Backup delete error:", error);
    return NextResponse.json(
      { error: "Delete failed", message: error.message },
      { status: 500 }
    );
  }
}
