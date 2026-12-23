// SPDX-License-Identifier: MIT
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The bundled frame does the accusing: huge eyes, coffee flecks down a
// white chest, and a spill racing toward the viewer. This program only
// guards the delivery, confirming the PNG signature, square 1024x1024
// IHDR, 1 MiB ceiling, and IEND trailer before copying entry.png out.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const bytes = readFileSync(source);

const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (bytes.length < 33 || signature.some((b, i) => bytes[i] !== b)) {
  throw new Error("entry.png does not start with the PNG signature");
}
if (bytes.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("entry.png is missing its IHDR chunk");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be 1024x1024, got ${width}x${height}`);
}
const size = statSync(source).size;
if (size > 1024 * 1024) {
  throw new Error(`entry.png must be at most 1 MiB, got ${size} bytes`);
}
const trailer = bytes.subarray(bytes.length - 12);
if (trailer.toString("ascii", 4, 8) !== "IEND") {
  throw new Error("entry.png does not end with the IEND chunk");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "entry.png"));
console.log(`copied ${width}x${height} entry.png (${size} bytes) to ${outDir}`);
