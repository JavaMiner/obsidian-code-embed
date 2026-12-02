import { unzipSync, strToU8 } from "fflate";
import type { App } from "obsidian";
import { t } from "./locale";
import { MARKER, LEGACY_MARKER, isMarker } from "./package-index";

function invalid(detail: string): never {
  throw new Error(t("invalidPackage") + " · " + detail);
}

function checkPath(path: string) {
  for (const part of path.split("/")) {
    if (
      !part ||
      part === "." ||
      part === ".." ||
      /[\\:*?"<>|\p{Cc}]/u.test(part) ||
      /[. ]$/.test(part) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)
    )
      invalid(path);
  }
  return path;
}

export function importEntries(bytes: Uint8Array, filename: string) {
  const files = new Map<string, Uint8Array>();
  const paths = new Map<string, string>();
  function add(path: string, data: Uint8Array) {
    checkPath(path);
    const parts = path.split("/");
    for (let i = 1; i <= parts.length; i++) {
      const prefix = parts.slice(0, i).join("/");
      const key = prefix.normalize("NFC").toLowerCase();
      const entry = i === parts.length ? prefix : prefix + "/";
      if (paths.has(key) && (paths.get(key) !== entry || i === parts.length)) invalid(path);
      paths.set(key, entry);
    }
    files.set(path, data);
  }
  if (/\.zip$/i.test(filename)) {
    let size = 0;
    const entries = unzipSync(bytes, {
      filter(entry) {
        size += entry.originalSize;
        if (size > 128 * 1024 * 1024) invalid(filename);
        return !entry.name.endsWith("/");
      },
    });
    for (const [path, data] of Object.entries(entries)) add(path, data);
    if (!files.has(MARKER) && !files.has(LEGACY_MARKER)) invalid(MARKER);
  } else {
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    const prolly =
      !!data && typeof data === "object" && "format" in data && data.format === "prolly";
    const prompts: unknown =
      prolly && "version" in data && data.version === 1 && "prompts" in data ? data.prompts : data;
    if (!Array.isArray(prompts)) invalid(filename);
    add(MARKER, strToU8("# " + packageName(filename) + "\n"));
    for (const prompt of prompts as unknown[]) {
      if (
        !prompt ||
        typeof prompt !== "object" ||
        !("title" in prompt) ||
        !("text" in prompt) ||
        typeof prompt.title !== "string" ||
        !prompt.title ||
        typeof prompt.text !== "string"
      )
        invalid(filename);
      let title: string = prompt.title;
      if (prolly && "folder" in prompt && prompt.folder) {
        if (typeof prompt.folder !== "string") invalid(filename);
        const folder = checkPath(prompt.folder);
        const prefix = folder.split("/");
        if (prefix[0] === packageName(filename)) prefix.shift();
        title = [...prefix, title].join("/");
      }
      const path = checkPath(title + ".md");
      if (isMarker(path.split("/").pop()?.toLowerCase())) invalid(path);
      add(path, strToU8(prompt.text));
    }
  }
  return files;
}

function packageName(filename: string) {
  return filename.replace(/(?:\.mp\.prompt\.json|\.prolly\.json|\.json|\.zip)$/i, "");
}

export async function importPackage(app: App, file: File, parent: string) {
  const name = checkPath(packageName(file.name));
  if (name.includes("/") || name.startsWith(".") || file.size > 128 * 1024 * 1024)
    invalid(file.name);
  const files = importEntries(new Uint8Array(await file.arrayBuffer()), file.name);
  const { vault } = app;
  const base = parent && parent !== "/" ? parent + "/" + name : name;
  let target = base;
  for (let i = 2; await vault.adapter.exists(target); i++) target = base + " (" + i + ")";
  const stage = await vault.createFolder(target + ".import-" + crypto.randomUUID());
  try {
    const dirs = new Set<string>();
    for (const [relative, data] of files) {
      const parts = relative.split("/");
      let dir = stage.path;
      for (const part of parts.slice(0, -1)) {
        dir += "/" + part;
        if (!dirs.has(dir)) {
          await vault.createFolder(dir);
          dirs.add(dir);
        }
      }
      const path = stage.path + "/" + relative;
      const buffer = new Uint8Array(data).buffer;
      if (relative.split("/").some((part) => part.startsWith(".")))
        await vault.adapter.writeBinary(path, buffer);
      else await vault.createBinary(path, buffer);
    }
    await vault.rename(stage, target);
  } catch (error) {
    await vault.adapter.trashLocal(stage.path);
    throw error;
  }
  return target;
}
