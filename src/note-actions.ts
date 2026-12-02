import {
  setIcon,
  Component,
  MarkdownView,
  Modal,
  Notice,
  Platform,
  type Editor,
  type TFile,
  type WorkspaceLeaf,
} from "obsidian";
import type CodeEmbedPlugin from "./main";
import {
  noteReferences,
  blockKind,
  expandBlock,
  expandNote,
  findFences,
  selectedKinds,
  replaceFenceBody,
  type Fence,
  type ResolveReference,
} from "./action-markdown";
import type { EditorView } from "@codemirror/view";
import { UsageDisplay } from "./usage-display";
import { snapshotName } from "./snapshot-name";
import { applyArgs } from "./fragments";
import { PackageExportModal, packageArchive, promptJson } from "./package-export";
import { relativeTo } from "./package-index";
import { t } from "./locale";

const icons = {
  copy: "copy",
  view: "👁️",
  highlight: "🖍️",
  permanent: "🔒",
  actionSettings: "⚙️",
} as const;
export type Action = keyof typeof icons;
export interface BlockTarget {
  line: number;
  language: string;
  body: string;
}

export function actionBar(
  parent: HTMLElement,
  cls: string,
  run: (action: Action) => Promise<void>,
  noteHasReferences?: boolean,
) {
  const bar = parent.createSpan({ cls });
  for (const action of ["copy", "view", "highlight", "permanent", "actionSettings"] as const) {
    if ((action === "permanent" || action === "highlight") && noteHasReferences === undefined)
      continue;
    const label = t(action === "permanent" ? "saveSnapshot" : action);
    const button = bar.createEl("button", {
      attr: { type: "button", "data-action": action, "aria-label": label, title: label },
    });
    if (action === "copy") setIcon(button, "copy");
    else button.createSpan({ text: icons[action], attr: { "aria-hidden": "true" } });
    button.createSpan({
      cls: "ce-action-label",
      text: t(
        (
          {
            copy: "copyLabel",
            view: "previewLabel",
            highlight: "highlight",
            permanent: "freezeLabel",
            actionSettings: "settingsLabel",
          } as const
        )[action],
      ),
    });
    if (action === "highlight") {
      button.setAttribute("aria-pressed", "false");
      button.createSpan({ cls: "ce-usage-count", text: "0/0" });
    }
    button.disabled = action === "highlight" || (action === "permanent" && !noteHasReferences);
    let busy = false;
    button.onmousedown = (event) => event.preventDefault();
    button.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (busy) return;
      busy = true;
      run(action)
        .catch(
          (error: unknown) => new Notice(error instanceof Error ? error.message : String(error)),
        )
        .finally(() => {
          busy = false;
        });
    };
  }
  return bar;
}

export class NoteActions {
  private readonly partners = new WeakMap<WorkspaceLeaf, WorkspaceLeaf>();

  private readonly reservedPaths = new Set<string>();

  readonly usage: UsageDisplay;
  constructor(private readonly plugin: CodeEmbedPlugin) {
    this.usage = new UsageDisplay(plugin);
  }

  private syncUsage(
    view: MarkdownView,
    bar: HTMLElement,
    toggle = false,
    source = view.getViewData(),
  ) {
    if (!view.file) return;
    const cm =
      view.getMode() === "source" ? (view.editor as Editor & { cm?: EditorView }).cm : undefined;
    return this.usage.sync(
      bar,
      view.contentEl,
      view.file.path,
      cm?.state.doc.toString() ?? source.replace(/\r\n/g, "\n"),
      cm,
      toggle,
    );
  }

  private get workspace() {
    return this.plugin.app.workspace;
  }

  private resolver(path: string, source?: string): ResolveReference {
    const snapshots = new Map<string, Promise<string>>();
    return (ref, local) =>
      this.plugin.resolve(ref, path, [], false, local, undefined, {
        failOnError: true,
        read: (file) => {
          let pending = snapshots.get(file.path);
          if (!pending) {
            pending = this.plugin.app.vault.read(file);
            snapshots.set(file.path, pending);
          }
          return pending;
        },
        source: source === undefined ? undefined : { path, text: source },
      });
  }

  async copyBlock(source: string, fence: Fence, path: string, noteSource?: string) {
    const raw = source.slice(fence.bodyStart, fence.bodyEnd);
    const ending = raw.match(/\r?\n$/)?.[0] ?? "";
    const body = raw.slice(0, raw.length - ending.length);
    const expanded = await expandBlock(body, this.resolver(path, noteSource));
    const content = applyArgs(expanded, [], false);
    const text = this.plugin.settings.copyWholeBlock
      ? replaceFenceBody(source, fence, content + ending).replace(/\r?\n$/, "")
      : content;
    await navigator.clipboard.writeText(text);
  }

  async showBlock(target: BlockTarget, path: string) {
    const modal = new Modal(this.plugin.app);
    modal.titleEl.setText(t("view"));
    modal.contentEl.dataset.ceRendered = "1";
    modal.contentEl.addClass("markdown-rendered");
    modal.open();
    const owner = this.plugin.addChild(new Component());
    modal.onClose = () => {
      this.plugin.removeChild(owner);
    };
    await this.plugin.renderBlockPreview(
      target.body,
      target.language,
      path,
      modal.contentEl,
      owner,
    );
  }

  mountNoteBars() {
    for (const leaf of this.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (!(view instanceof MarkdownView) || !view.file) continue;
      const source = view.getViewData();
      const hasRefs = !noteReferences(source).next().done;
      const mobile = Platform.isMobile;
      const host = mobile
        ? view.contentEl.querySelector<HTMLElement>(
            view.getMode() === "source"
              ? ".markdown-source-view .cm-sizer"
              : ".markdown-reading-view .markdown-preview-sizer > .mod-header",
          )
        : view.contentEl;
      if (!host) continue;
      let bar = view.contentEl.querySelector<HTMLElement>(".ce-note-actions");
      if (!bar || bar.parentElement !== host) {
        bar ??= actionBar(host, "ce-note-actions", (action) => this.run(view, action), hasRefs);
        host.prepend(bar);
      }
      const lock = bar.querySelector<HTMLButtonElement>("[data-action=permanent]");
      if (lock) lock.disabled = !hasRefs;
      this.updatePackageAction(bar, view.file);
      void this.syncUsage(view, bar, false, source)?.catch(console.error);
    }
  }

  private updatePackageAction(bar: HTMLElement, file: TFile) {
    const root = this.plugin.packages().root(file.path);
    let button = bar.querySelector<HTMLButtonElement>(".ce-note-root");
    if (root === null) {
      bar.querySelector(".ce-package-export")?.remove();
      button?.remove();
      return;
    }
    if (!button) {
      button = bar.createEl("button", { cls: "ce-note-root", attr: { type: "button" } });
      button.createSpan({ text: "📝", attr: { "aria-hidden": "true" } });
      button.createSpan({ cls: "ce-action-label" });
      bar.prepend(button);
    }
    const name = root.split("/").pop() || this.plugin.app.vault.getName();
    this.packageExportButton(bar, button, root);
    const label = t("editDescription");
    if (button.lastElementChild?.textContent !== label) button.lastElementChild?.setText(label);
    button.title = t("editDescription") + " · " + (root || name);
    button.setAttribute("aria-label", button.title);
    button.onclick = () => {
      this.plugin.editMarker(root).catch((error: unknown) => new Notice(String(error)));
    };
  }

  packageExportButton(parent: HTMLElement, edit: HTMLElement, root: string) {
    let button = parent.querySelector<HTMLButtonElement>(".ce-package-export");
    if (!button) {
      button = parent.createEl("button", {
        cls: "ce-package-export",
        attr: { type: "button", "aria-label": t("exportPackage"), title: t("exportPackage") },
      });
      button.createSpan({ text: "📦", attr: { "aria-hidden": "true" } });
      button.createSpan({ cls: "ce-action-label", text: t("exportPackage") });
      edit.before(button);
      button.onpointerdown = button.onmousedown = (e) => e.stopPropagation();
    }
    button.onclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
      const name = root.split("/").pop() || this.plugin.app.vault.getName();
      new PackageExportModal(this.plugin.app, name, (format) =>
        this.exportPackage(root, format),
      ).open();
    };
  }

  async exportPackage(root: string, format: "zip" | "json") {
    const { vault } = this.plugin.app;
    const index = this.plugin.packages();
    if (!index.roots.has(root)) throw new Error(t("outsidePackage"));
    const files = [...(index.groups.get(root) ?? [])].sort((a, b) => a.path.localeCompare(b.path));
    if (format === "zip") {
      const entries = new Map<string, Uint8Array>();
      const marker = this.plugin.packageMarker(root);
      entries.set(relativeTo(root, marker), new Uint8Array(await vault.adapter.readBinary(marker)));
      for (const file of files)
        entries.set(relativeTo(root, file.path), new Uint8Array(await vault.readBinary(file)));
      return new Blob([new Uint8Array(packageArchive(entries))], { type: "application/zip" });
    }
    const prompts = [];
    for (const file of files.filter((f) => f.extension === "md")) {
      const source = await vault.read(file);
      try {
        const text = await expandNote(source, this.resolver(file.path, source));
        prompts.push({
          title: relativeTo(root, file.path).slice(0, -3),
          text: applyArgs(text, [], false),
        });
      } catch (error) {
        throw new Error(file.path + " — " + String(error));
      }
    }
    return new Blob([promptJson(prompts)], { type: "application/json" });
  }

  async run(view: MarkdownView, action: Action) {
    const file = view.file;
    if (!file) return;
    if (action === "actionSettings") return this.plugin.openActionSettings();
    if (action === "view") return this.split(view);
    if (action === "highlight") {
      const bar = view.contentEl.querySelector<HTMLElement>(".ce-note-actions");
      if (bar) await this.syncUsage(view, bar, true);
      return;
    }

    const other = this.workspace
      .getLeavesOfType("markdown")
      .map((leaf) => leaf.view)
      .find(
        (candidate): candidate is MarkdownView =>
          candidate instanceof MarkdownView &&
          candidate.file === file &&
          candidate.getMode() === "source",
      );
    const sourceView = view.getMode() === "source" ? view : other;
    const editor = sourceView?.editor;
    const source = editor ? editor.getValue() : await this.plugin.app.vault.read(file);
    await this.runDocument(
      action,
      file.path,
      source,
      view.leaf,
      () => view.file === file && (!editor || editor.getValue() === source),
    );
  }

  async runDocument(
    action: "copy" | "permanent",
    path: string,
    source: string,
    leaf: WorkspaceLeaf,
    isCurrent: () => boolean,
  ) {
    const kinds =
      action === "copy" ? selectedKinds(this.plugin.settings.blockActionKinds) : undefined;
    const expanded = await expandNote(source, this.resolver(path, source), kinds);
    if (action === "copy") return navigator.clipboard.writeText(expanded);
    if (expanded === source) return;
    if (!isCurrent()) throw new Error(t("sourceChanged"));
    const copy = await this.createSnapshot(path, expanded);
    if (isCurrent()) await leaf.openFile(copy);
  }

  async runBlock(action: Action, path: string, source: string, target: BlockTarget) {
    if (action === "actionSettings")
      return this.plugin.openActionSettings(blockKind(target.language));
    if (action === "view") return this.showBlock(target, path);
    const kinds = selectedKinds(this.plugin.settings.blockActionKinds);
    const fence = findFences(source).find((candidate) => candidate.line === target.line);
    if (
      !fence ||
      !kinds.has(blockKind(fence.language)) ||
      blockKind(fence.language) !== blockKind(target.language)
    )
      throw new Error(t("sourceChanged"));
    const body = source.slice(fence.bodyStart, fence.bodyEnd);
    const normalize = (value: string) => value.replace(/\r\n/g, "\n").replace(/\n$/, "");
    if (normalize(body) !== normalize(target.body)) throw new Error(t("sourceChanged"));
    if (action === "copy") await this.copyBlock(source, fence, path, source);
  }

  private async createSnapshot(sourcePath: string, text: string) {
    const vault = this.plugin.app.vault;
    const prefix = sourcePath.slice(0, sourcePath.lastIndexOf("/") + 1);
    const basename = sourcePath.slice(prefix.length, -3).replace(/^\./, "");
    const day = new Date();
    for (let version = 1; ; version++) {
      const path =
        prefix + snapshotName(this.plugin.settings.snapshotTemplate, basename, day, version);
      if (this.reservedPaths.has(path) || vault.getAbstractFileByPath(path)) continue;
      this.reservedPaths.add(path);
      try {
        if (await vault.adapter.exists(path)) continue;
        return await vault.create(path, text);
      } catch (error) {
        if (!(await vault.adapter.exists(path))) throw error;
      } finally {
        this.reservedPaths.delete(path);
      }
    }
  }

  private async split(view: MarkdownView) {
    const leaf = view.leaf;
    const state = leaf.getViewState();
    const mode = view.getMode() === "source" ? "preview" : "source";
    const next = { type: "markdown", state: { ...state.state, file: view.file?.path, mode } };
    if (Platform.isPhone) {
      await leaf.setViewState(next);
      return;
    }
    const partner = this.partners.get(leaf);
    if (partner && this.workspace.getLeavesOfType("markdown").includes(partner)) {
      await partner.setViewState(next);
      this.workspace.setActiveLeaf(partner, { focus: true });
      return;
    }
    const other = this.workspace.createLeafBySplit(leaf, "vertical", mode === "source");
    const preview = mode === "preview" ? other : leaf;
    try {
      await other.setViewState(next);
      other.setGroupMember(leaf);
      this.partners.set(leaf, other);
      this.partners.set(other, leaf);
      if (preview.view instanceof MarkdownView) preview.view.previewMode.rerender(true);
    } catch (error) {
      other.detach();
      throw error;
    }
  }
}
