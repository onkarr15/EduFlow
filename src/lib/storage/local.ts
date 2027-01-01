import fs from "fs/promises";
import path from "path";

const UPLOAD_ROOT = path.join(process.cwd(), ".uploads");

/**
 * Safe local filesystem storage abstraction (stored outside /public).
 * Prevents path traversal by confining keys to "<userId>/<filename>".
 */
export function resolveSafeStoragePath(storageKey: string): string {
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const resolved = path.resolve(UPLOAD_ROOT, normalized);
  if (!resolved.startsWith(path.resolve(UPLOAD_ROOT) + path.sep)) {
    throw new Error("Invalid storage path.");
  }
  return resolved;
}

export async function saveLocalUpload(
  userId: string,
  originalName: string,
  bytes: Buffer
): Promise<string> {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
  const key = `${userId}/${Date.now()}_${safeName}`;
  const fullPath = resolveSafeStoragePath(key);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, bytes);
  return key;
}

export async function readLocalUpload(storageKey: string): Promise<Buffer> {
  const fullPath = resolveSafeStoragePath(storageKey);
  return fs.readFile(fullPath);
}

export async function deleteLocalUpload(storageKey: string): Promise<void> {
  try {
    const fullPath = resolveSafeStoragePath(storageKey);
    await fs.unlink(fullPath);
  } catch {
    // Ignore missing file on cleanup
  }
}
