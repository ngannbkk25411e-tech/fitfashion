import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const productsRoot = path.join(projectRoot, "public", "products");
const dracoDecoderRoot = path.join(projectRoot, "public", "draco");
const requiredDracoFiles = ["draco_decoder.js", "draco_decoder.wasm", "draco_wasm_wrapper.js"];

function collectGlbFiles(directory) {
  const results = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) results.push(...collectGlbFiles(fullPath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".glb")) results.push(fullPath);
  }
  return results;
}

function validateGlb(filePath) {
  const buffer = fs.readFileSync(filePath);
  const relativePath = path.relative(projectRoot, filePath).replaceAll(path.sep, "/");
  if (buffer.length < 20) throw new Error(relativePath + ": file is too small to be a GLB.");
  if (buffer.toString("ascii", 0, 4) !== "glTF") throw new Error(relativePath + ": invalid GLB magic header.");
  if (buffer.readUInt32LE(4) !== 2) throw new Error(relativePath + ": expected GLB version 2.");
  if (buffer.readUInt32LE(8) !== buffer.length) throw new Error(relativePath + ": declared length does not match file size.");

  const jsonLength = buffer.readUInt32LE(12);
  const jsonType = buffer.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a || 20 + jsonLength > buffer.length) {
    throw new Error(relativePath + ": missing or invalid JSON chunk.");
  }

  let document;
  try {
    document = JSON.parse(buffer.toString("utf8", 20, 20 + jsonLength).trim());
  } catch {
    throw new Error(relativePath + ": GLB JSON chunk is not valid JSON.");
  }

  const binaryHeaderOffset = 20 + jsonLength;
  if (binaryHeaderOffset + 8 > buffer.length) {
    throw new Error(relativePath + ": GLB binary chunk header is missing.");
  }
  const binaryLength = buffer.readUInt32LE(binaryHeaderOffset);
  const binaryType = buffer.readUInt32LE(binaryHeaderOffset + 4);
  if (
    binaryType !== 0x004e4942 ||
    binaryHeaderOffset + 8 + binaryLength > buffer.length
  ) {
    throw new Error(relativePath + ": GLB binary chunk is invalid.");
  }
  if (document.buffers?.[0]?.uri) {
    throw new Error(relativePath + ": GLB references an external buffer.");
  }
  if (document.buffers?.[0]?.byteLength > binaryLength) {
    throw new Error(relativePath + ": binary chunk is shorter than the declared buffer.");
  }

  if (!document.asset?.version?.startsWith("2")) throw new Error(relativePath + ": glTF asset version is not 2.x.");
  if (!Array.isArray(document.nodes) || !Array.isArray(document.meshes) || !document.meshes.length) {
    throw new Error(relativePath + ": no mesh data found.");
  }

  const sceneIndex = Number.isInteger(document.scene) ? document.scene : 0;
  const scene = document.scenes?.[sceneIndex];
  if (!scene || !Array.isArray(scene.nodes) || !scene.nodes.length) {
    throw new Error(relativePath + ": default scene has no root nodes.");
  }

  const visited = new Set();
  const stack = [...scene.nodes];
  let reachablePrimitives = 0;
  while (stack.length) {
    const nodeIndex = stack.pop();
    if (!Number.isInteger(nodeIndex) || nodeIndex < 0 || nodeIndex >= document.nodes.length) {
      throw new Error(relativePath + ": scene references an invalid node.");
    }
    if (visited.has(nodeIndex)) continue;
    visited.add(nodeIndex);
    const node = document.nodes[nodeIndex];
    if (Number.isInteger(node.mesh)) {
      const mesh = document.meshes[node.mesh];
      if (!mesh || !Array.isArray(mesh.primitives) || mesh.primitives.length === 0) {
        throw new Error(relativePath + ": node references a missing or empty mesh.");
      }
      for (const primitive of mesh.primitives) {
        if (!Number.isInteger(primitive.attributes?.POSITION)) {
          throw new Error(relativePath + ": mesh primitive has no POSITION attribute.");
        }
        reachablePrimitives += 1;
      }
    }
    if (Array.isArray(node.children)) stack.push(...node.children);
  }

  if (reachablePrimitives === 0) throw new Error(relativePath + ": default scene has no reachable mesh.");
  return { path: relativePath, size: buffer.length, primitives: reachablePrimitives };
}

function validateAssetManifest() {
  const manifestPath = path.join(projectRoot, "lib", "try-on-assets.ts");
  const lines = fs.readFileSync(manifestPath, "utf8").split(/\r?\n/);
  const errors = [];
  let currentProduct = "";
  let currentFolder = "";
  let inFiles = false;
  let referenceCount = 0;

  for (const line of lines) {
    const productMatch = !inFiles ? line.match(/^\s*"([^"]+)":\s*\{$/) : null;
    if (productMatch) {
      currentProduct = productMatch[1];
      currentFolder = "";
      continue;
    }

    if (!currentProduct) continue;
    const folderMatch = !inFiles ? line.match(/^\s*folder:\s*"([^"]+)",?\s*$/) : null;
    if (folderMatch) {
      currentFolder = folderMatch[1];
      continue;
    }

    if (!inFiles && /files:\s*\{/.test(line)) {
      inFiles = true;
      continue;
    }

    if (inFiles) {
      const entryMatch = line.match(/^\s*(?:"([^"]+)"|([a-z_]+)):\s*"([^"]+\.glb)",?\s*$/);
      if (entryMatch) {
        const silhouette = entryMatch[1] || entryMatch[2];
        const filename = entryMatch[3];
        const relativePath = path.join("public", "products", currentFolder, silhouette, filename);
        referenceCount += 1;
        if (!fs.existsSync(path.join(projectRoot, relativePath))) {
          errors.push(currentProduct + " -> " + relativePath);
        }
        continue;
      }
      if (/^\s*\},?\s*$/.test(line)) {
        inFiles = false;
        continue;
      }
    }

    if (!inFiles && /^\s*\},?\s*$/.test(line)) {
      currentProduct = "";
      currentFolder = "";
    }
  }

  if (referenceCount === 0) throw new Error("No 3D model references were found in lib/try-on-assets.ts.");
  if (errors.length) {
    throw new Error("Missing 3D model files in manifest:\n" + errors.join("\n"));
  }
  return referenceCount;
}

if (!fs.existsSync(productsRoot)) throw new Error("public/products directory was not found.");
for (const filename of requiredDracoFiles) {
  if (!fs.existsSync(path.join(dracoDecoderRoot, filename))) {
    throw new Error("Required local Draco decoder file is missing: public/draco/" + filename);
  }
}
const manifestReferenceCount = validateAssetManifest();
const files = collectGlbFiles(productsRoot);
if (!files.length) throw new Error("No GLB assets were found.");

const failures = [];
for (const filePath of files) {
  try {
    validateGlb(filePath);
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error));
  }
}

if (failures.length) {
  console.error("Virtual try-on GLB validation failed:");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log(
    "Virtual try-on asset validation passed: " + manifestReferenceCount +
    " manifest references and " + files.length + " GLB files."
  );
}
