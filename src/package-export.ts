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

export class PackageExportModal extends Modal {
  private url?: string;
  constructor(
    app: App,
    private readonly name: string,
    private readonly format: "zip" | "json",
    private readonly build: () => Promise<Blob>,
  ) {
    super(app);
  }
  onOpen() {
    this.titleEl.setText(
      t(this.format === "zip" ? "exportZip" : "exportMyPrompt") + " · " + this.name,
    );
    void this.build()
      .then((blob) => {
        if (!this.contentEl.isConnected) return;
        const filename = this.name + (this.format === "zip" ? ".zip" : ".mp.prompt.json");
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
