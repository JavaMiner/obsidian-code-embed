import { zipSync, type Zippable } from "fflate";
import { Modal, Notice, type App } from "obsidian";
import { t } from "./locale";

export function packageArchive(files: ReadonlyMap<string, Uint8Array>) {
  const entries: Zippable = Object.create(null) as Zippable;
  for (const [path, bytes] of files) entries[path] = bytes;
  return zipSync(entries, { level: 0 });
}

export function promptJson(prompts: { title: string; text: string }[]) {
  return JSON.stringify(
    prompts.map((prompt) => ({ ...prompt, usePlaceholders: false, autoExecute: false })),
    null,
    2,
  );
}

export const exportFormats = {
  zip: { label: "exportZip", suffix: ".zip" },
  json: { label: "exportMyPrompt", suffix: ".mp.prompt.json" },
  prolly: { label: "exportProlly", suffix: ".prolly.json" },
} as const;
export type ExportFormat = keyof typeof exportFormats;

export async function prollyJson(
  prompts: { title: string; text: string }[],
  vault: string,
  root: string,
) {
  const folderName = (name: string) => name.replace(/[›>]/g, "·");
  const packageName = folderName(root.split("/").pop() || vault);
  const updated = Date.now();
  const records = await Promise.all(
    prompts.map(async (prompt) => {
      const parts = prompt.title.split("/");
      const folder =
        parts.length > 1 ? packageName + "/" + folderName(parts.shift()!) : packageName;
      const identity = new TextEncoder().encode(JSON.stringify([vault, root, prompt.title]));
      const digest = new Uint8Array(await window.crypto.subtle.digest("SHA-256", identity));
      const id =
        "pa_" + Array.from(digest.subarray(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
      return { id, title: parts.join("/"), text: prompt.text, folder, updated };
    }),
  );
  return JSON.stringify(
    { format: "prolly", version: 1, exportedAt: new Date(updated).toISOString(), prompts: records },
    null,
    2,
  );
}

export class PackageExportModal extends Modal {
  private url?: string;
  constructor(
    app: App,
    private readonly name: string,
    private readonly format: ExportFormat,
    private readonly build: () => Promise<Blob>,
  ) {
    super(app);
  }
  onOpen() {
    this.titleEl.setText(t(exportFormats[this.format].label) + " · " + this.name);
    void this.build()
      .then((blob) => {
        if (!this.contentEl.isConnected) return;
        const filename = this.name + exportFormats[this.format].suffix;
        this.url = URL.createObjectURL(blob);
        const link = this.contentEl.createEl("a", { text: filename, href: this.url });
        link.download = filename;
        const files = [new File([blob], filename, { type: blob.type })];
        if (navigator.canShare?.({ files })) {
          link.onclick = (event) => {
            event.preventDefault();
            void navigator.share({ files }).catch((error: unknown) => new Notice(String(error)));
          };
        }
        link.focus();
      })
      .catch((error: unknown) => {
        this.close();
        new Notice(String(error));
      });
  }
  onClose() {
    if (this.url) URL.revokeObjectURL(this.url);
    this.contentEl.empty();
  }
}
