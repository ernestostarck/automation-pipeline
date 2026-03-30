import fs from "node:fs/promises";

export async function safeUnlink(filePath) {
  if (!filePath) {
    return;
  }
  await fs.unlink(filePath).catch(() => {});
}
