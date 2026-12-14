import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDirectory = path.join(projectRoot, "node_modules", "three", "examples", "jsm", "libs", "draco", "gltf");
const destinationDirectory = path.join(projectRoot, "public", "draco");
const requiredFiles = ["draco_decoder.js", "draco_decoder.wasm", "draco_wasm_wrapper.js"];

if (!fs.existsSync(sourceDirectory)) {
  throw new Error("Three.js Draco decoder assets were not found at " + sourceDirectory);
}

fs.mkdirSync(destinationDirectory, { recursive: true });
for (const filename of requiredFiles) {
  const source = path.join(sourceDirectory, filename);
  if (!fs.existsSync(source)) {
    throw new Error("Required Draco decoder file is missing: " + source);
  }
  fs.copyFileSync(source, path.join(destinationDirectory, filename));
}

console.log("Prepared local Draco decoder assets in public/draco.");
