import { copyFile, mkdir, readdir, unlink, stat } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

const DATABASE_FILE = join(process.cwd(), "dev.db");
const BACKUPS_DIR = join(process.cwd(), "backups");

export interface BackupInfo {
  filename: string;
  sizeBytes: number;
  createdAt: string;
}

/**
 * Creates a timestamped copy of dev.db in the backups/ directory.
 * @returns The filename of the created backup
 */
export async function createBackup(): Promise<string> {
  if (!existsSync(DATABASE_FILE)) {
    throw new Error("Source database file dev.db not found");
  }

  if (!existsSync(BACKUPS_DIR)) {
    await mkdir(BACKUPS_DIR, { recursive: true });
  }

  const timestamp = new Date()
    .toISOString()
    .replace(/T/, "_")
    .replace(/\..+/, "")
    .replace(/:/g, "-");
  
  const filename = `backup-${timestamp}.db`;
  const destination = join(BACKUPS_DIR, filename);

  await copyFile(DATABASE_FILE, destination);
  console.log(`💾 [Database Backup Created] ${filename}`);
  return filename;
}

/**
 * Lists all database backup files in backups/.
 */
export async function listBackups(): Promise<BackupInfo[]> {
  if (!existsSync(BACKUPS_DIR)) {
    return [];
  }

  const files = await readdir(BACKUPS_DIR);
  const dbBackups = files.filter((f) => f.startsWith("backup-") && f.endsWith(".db"));

  const list: BackupInfo[] = [];
  for (const filename of dbBackups) {
    const filePath = join(BACKUPS_DIR, filename);
    const fileStats = await stat(filePath);
    list.push({
      filename,
      sizeBytes: fileStats.size,
      createdAt: fileStats.birthtime.toISOString(),
    });
  }

  // Sort: newest first
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Restores a database backup by copying it over dev.db.
 */
export async function restoreBackup(filename: string): Promise<boolean> {
  const backupPath = join(BACKUPS_DIR, filename);
  if (!existsSync(backupPath)) {
    throw new Error("Backup file not found");
  }

  // Backup current state before restoring just in case
  const currentTempBackup = join(BACKUPS_DIR, `pre-restore-temp.db`);
  if (existsSync(DATABASE_FILE)) {
    await copyFile(DATABASE_FILE, currentTempBackup);
  }

  try {
    await copyFile(backupPath, DATABASE_FILE);
    console.log(`🔄 [Database Restored Successfully] from ${filename}`);
    
    // Delete temp pre-restore backup upon success
    if (existsSync(currentTempBackup)) {
      await unlink(currentTempBackup);
    }
    return true;
  } catch (err) {
    console.error("Failed to restore backup, rolling back to pre-restore state:", err);
    // Rollback
    if (existsSync(currentTempBackup)) {
      await copyFile(currentTempBackup, DATABASE_FILE);
      await unlink(currentTempBackup);
    }
    throw err;
  }
}

/**
 * Deletes a specific backup file.
 */
export async function deleteBackup(filename: string): Promise<boolean> {
  const backupPath = join(BACKUPS_DIR, filename);
  if (!existsSync(backupPath)) {
    return false;
  }

  await unlink(backupPath);
  console.log(`🗑️ [Database Backup Deleted] ${filename}`);
  return true;
}
