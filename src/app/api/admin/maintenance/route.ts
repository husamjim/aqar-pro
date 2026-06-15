import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import db from "@/lib/db";
import { listBackups } from "@/lib/dbBackup";

const STATE_FILE = join(process.cwd(), "public", "maintenance_state.json");

// Helper: Read maintenance mode state
function getMaintenanceState() {
  if (!existsSync(STATE_FILE)) {
    return { active: false };
  }
  try {
    const data = readFileSync(STATE_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return { active: false };
  }
}

// Security: Verify user has ADMIN or MAINTENANCE role
async function checkAuth() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("aqar_session");
    if (!sessionCookie || !sessionCookie.value) return false;

    const user = JSON.parse(Buffer.from(sessionCookie.value, "base64").toString("utf-8"));
    return user.role === "ADMIN" || user.role === "MAINTENANCE";
  } catch {
    return false;
  }
}

/**
 * GET - Publicly checks maintenance state, and returns system health details for authenticated admins/maintenance users
 */
export async function GET() {
  const isMaintenanceActive = getMaintenanceState().active;
  const isAuthorized = await checkAuth();

  // If not authorized, return only basic maintenance state
  if (!isAuthorized) {
    return NextResponse.json({ active: isMaintenanceActive });
  }

  // Otherwise, run health diagnostics
  try {
    // 1. Check Database connection
    let dbStatus = "OK";
    let dbUsersCount = 0;
    try {
      dbUsersCount = await db.user.count();
    } catch (err) {
      dbStatus = "ERROR";
    }

    // 2. Check Storage uploads directory
    let storageStatus = "OK";
    const uploadDir = join(process.cwd(), "public", "uploads");
    if (!existsSync(uploadDir)) {
      storageStatus = "WARNING (Directory missing, will auto-create on upload)";
    }

    // 3. Count database backups
    let backupsCount = 0;
    try {
      const backupsList = await listBackups();
      backupsCount = backupsList.length;
    } catch (err) {
      backupsCount = 0;
    }

    // 4. Memory and System info
    const memory = process.memoryUsage();
    const systemInfo = {
      platform: process.platform,
      nodeVersion: process.version,
      memoryHeapUsedMB: (memory.heapUsed / 1024 / 1024).toFixed(2),
      memoryHeapTotalMB: (memory.heapTotal / 1024 / 1024).toFixed(2),
      uptimeSeconds: Math.round(process.uptime()),
    };

    return NextResponse.json({
      active: isMaintenanceActive,
      health: {
        database: dbStatus,
        databaseUsers: dbUsersCount,
        storage: storageStatus,
        backupsCount,
        system: systemInfo,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { active: isMaintenanceActive, error: "Health check diagnostics failed", message: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST - Toggles global maintenance mode (Admins & Maintenance users only)
 */
export async function POST(request: Request) {
  const isAuthorized = await checkAuth();
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { active } = await request.json();
    if (active === undefined) {
      return NextResponse.json({ error: "active parameter is required" }, { status: 400 });
    }

    // Write new state
    const stateObj = { active: !!active, updatedAt: new Date().toISOString() };
    writeFileSync(STATE_FILE, JSON.stringify(stateObj, null, 2), "utf-8");

    console.log(`⚙️ [Maintenance Mode Updated] Active: ${!!active}`);
    return NextResponse.json({ success: true, active: !!active });
  } catch (error: any) {
    console.error("Failed to update maintenance state:", error);
    return NextResponse.json(
      { error: "Failed to update maintenance state", message: error.message },
      { status: 500 }
    );
  }
}
