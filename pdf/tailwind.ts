import fs from "node:fs";
import path from "node:path";

let cache: string | null = null;

export function getTailwindCSS(): string {
  if (cache) return cache;
  const filePath = path.join(process.cwd(), "pdf/tailwind.css");
  cache = fs.readFileSync(filePath, "utf-8");
  return cache;
}
