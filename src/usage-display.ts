import { type EditorView } from "@codemirror/view";
import { type MarkdownPostProcessorContext } from "obsidian";
import { blockUsage, type UsageBlock } from "./block-usage";
import type { RawReference } from "./model";
import { showUsage } from "./editor";
import { t } from "./locale";
import type CodeEmbedPlugin from "./main";
import { systemKey } from "./system-variables";

interface Display {
  path: string;
  source: string;
  revision: number;
  active: boolean;
  editor?: EditorView;
  blocks: UsageBlock[];
}

export class UsageDisplay {
  private readonly displays = new WeakMap<HTMLElement, Display>();
  private revision = -1;
  private exports?: Promise<Map<string, Set<string>>>;

  constructor(private readonly plugin: CodeEmbedPlugin) {}

  private sources = new WeakMap<RawReference[], Map<string, Set<string>>>();
  private packageIndex?: ReturnType<CodeEmbedPlugin["packages"]>;

  private async index() {
    const packages = this.plugin.packages();
    if (packages !== this.packageIndex) {
      this.sources = new WeakMap();
      this.packageIndex = packages;
    }
    const result = new Map<string, Set<string>>();
    for (const file of this.plugin.app.vault.getMarkdownFiles()) {
      const refs = await this.plugin.rawOf(file);
      let targets = this.sources.get(refs);
      if (!targets) {
        targets = new Map();
        for (const ref of refs) {
          if (ref.p.name === "." || systemKey(ref.ref)) continue;
          const path = this.plugin.findFile(ref.p.name, file.path)?.path;
          if (!path || path === file.path) continue;
          const selectors = targets.get(path) ?? new Set<string>();
          targets.set(path, selectors);
          selectors.add(ref.p.range);
        }
        this.sources.set(refs, targets);
      }
      for (const [path, selectors] of targets) {
        const ranges = result.get(path) ?? new Set<string>();
        for (const selector of selectors) ranges.add(selector);
        result.set(path, ranges);
      }
    }
    return result;
  }

  async sync(
    bar: HTMLElement,
    root: HTMLElement,
    path: string,
    source: string,
    editor?: EditorView,
    toggle = false,
  ) {
    const previous = this.displays.get(root);
    const revision = this.plugin.revision;
    const active = previous?.path === path && previous.active;
    if (
      previous &&
      previous.path === path &&
      previous.source === source &&
      previous.revision === revision &&
      previous.editor === editor &&
      !toggle &&
      this.exports &&
      bar.dataset.usageReady === path
    )
      return;
    const display: Display = {
      path,
      source,
      revision,
      editor,
      active: toggle ? !active : active,
      blocks: [],
    };
    this.displays.set(root, display);
    if (!this.exports || revision !== this.revision) {
      this.revision = revision;
      this.exports = this.index().catch((error: unknown) => {
        if (this.revision === revision) this.exports = undefined;
        throw error;
      });
    }
    const index = await this.exports;
    if (this.displays.get(root) !== display || !bar.isConnected) return;
    display.blocks = blockUsage(source, index.get(path) ?? []);
    const counts = {
      imports: display.blocks.filter((b) => b.imports).length,
      exports: display.blocks.filter((b) => b.exports).length,
    };
    const btn = bar.querySelector<HTMLButtonElement>('[data-action="highlight"]');
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(display.active));
    btn.title = t("highlightCounts", counts);
    btn.setAttribute("aria-label", t("highlight") + " · " + btn.title);
    btn.querySelector(".ce-usage-count")?.setText(counts.imports + "/" + counts.exports);
    bar.dataset.usageReady = path;
    root.classList.toggle("ce-show-usage", display.active);
    if (editor && (display.active || previous?.active))
      editor.dispatch({ effects: showUsage.of(display.active ? display.blocks : []) });
    for (const el of root.querySelectorAll<HTMLElement>("[data-ce-line-from]"))
      this.paint(el, display);
  }

  markSection(el: HTMLElement, ctx: MarkdownPostProcessorContext) {
    const section = ctx.getSectionInfo?.(el);
    if (!section) return;
    el.dataset.ceUsagePath = ctx.sourcePath;
    el.dataset.ceLineFrom = String(section.lineStart);
    el.dataset.ceLineTo = String(section.lineEnd + 1);
    const root = el.closest<HTMLElement>(".view-content");
    const display = root && this.displays.get(root);
    if (display?.path === ctx.sourcePath) this.paint(el, display);
    else if (!root)
      el.ownerDocument.defaultView?.requestAnimationFrame(() => {
        const host = el.closest<HTMLElement>(".view-content");
        const current = host && this.displays.get(host);
        if (current) this.paint(el, current);
      });
  }

  private paint(el: HTMLElement, display: Display) {
    const from = Number(el.dataset.ceLineFrom),
      to = Number(el.dataset.ceLineTo);
    const overlap =
      display.active && el.dataset.ceUsagePath === display.path
        ? display.blocks.filter((b) => b.start < to && from < b.end)
        : [];
    el.classList.toggle(
      "ce-usage-import",
      overlap.some((b) => b.imports),
    );
    el.classList.toggle(
      "ce-usage-export",
      overlap.some((b) => b.exports),
    );
  }
}
