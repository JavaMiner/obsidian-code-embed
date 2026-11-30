import { parseRef } from "./fragments";
import { type EditorView } from "@codemirror/view";
import { type MarkdownPostProcessorContext } from "obsidian";
import { blockUsage, type Citation, type UsageScope, type UsageBlock } from "./block-usage";
import type { RawReference } from "./model";
import { showUsage } from "./editor";
import { t } from "./locale";
import type CodeEmbedPlugin from "./main";
import { systemKey } from "./system-variables";

interface Display {
  path: string;
  source: string;
  offsets: number[];
  revision: number;
  active: boolean;
  editor?: EditorView;
  blocks: UsageBlock[];
}

export class UsageDisplay {
  private readonly displays = new WeakMap<HTMLElement, Display>();
  private revision = -1;
  private exports?: Promise<Map<string, Citation[]>>;

  constructor(private readonly plugin: CodeEmbedPlugin) {}

  private sources = new WeakMap<RawReference[], Map<string, Citation[]>>();
  private packageIndex?: ReturnType<CodeEmbedPlugin["packages"]>;

  scopeOf(name: string, path: string): UsageScope | undefined {
    if (name === ".") return "local";
    const target = this.plugin.findFile(name, path)?.path;
    if (target === path) return "local";
    const packages = this.plugin.packages();
    return target && packages.root(path) === packages.root(target) ? "package" : undefined;
  }
  private async index() {
    const packages = this.plugin.packages();
    if (packages !== this.packageIndex) {
      this.sources = new WeakMap();
      this.packageIndex = packages;
    }
    const result = new Map<string, Citation[]>();
    for (const file of this.plugin.app.vault.getMarkdownFiles()) {
      const refs = await this.plugin.rawOf(file);
      let targets = this.sources.get(refs);
      if (!targets) {
        targets = new Map();
        for (const ref of refs) {
          if (ref.p.name === "." || systemKey(ref.ref)) continue;
          const path = this.plugin.findFile(ref.p.name, file.path)?.path;
          if (!path || path === file.path || packages.root(path) !== packages.root(file.path))
            continue;
          const selectors = targets.get(path) ?? [];
          targets.set(path, selectors);
          selectors.push({ selector: ref.p.range, scope: "external" });
        }
        this.sources.set(refs, targets);
      }
      for (const [path, selectors] of targets) {
        const ranges = result.get(path) ?? [];
        for (const selector of selectors) ranges.push(selector);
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
      offsets: [0, ...Array.from(source.matchAll(/\n/g), (m) => m.index + 1)],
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
    display.blocks = blockUsage(source, index.get(path) ?? [], (name) => this.scopeOf(name, path));
    const counts = {
      imports: display.blocks.filter((b) => b.imports).length,
      exports: display.blocks.filter((b) => b.exports).length,
    };
    const btn = bar.querySelector<HTMLButtonElement>('[data-action="highlight"]');
    if (!btn) return;
    btn.disabled = counts.imports === 0 && counts.exports === 0;
    if (btn.disabled) display.active = false;
    btn.setAttribute("aria-pressed", String(display.active));
    btn.title = t("highlightCounts", counts);
    btn.setAttribute("aria-label", t("highlight") + " · " + btn.title);
    btn.querySelector(".ce-usage-count")?.setText(counts.imports + "/" + counts.exports);
    bar.dataset.usageReady = path;
    root.classList.toggle("ce-show-usage", display.active);
    if (editor && (display.active || previous?.active))
      editor.dispatch({ effects: showUsage.of(display.active ? display.blocks : []) });
    const markerPreview = root.querySelector<HTMLElement>(".ce-marker-preview-content");
    if (markerPreview) this.paintRefs(markerPreview, path, display.active);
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

  mapCode(
    code: HTMLElement,
    raw: string,
    segments: { from: number; to: number; value: string; ref: string | null }[],
    line?: number,
  ) {
    if (code.dataset.ceMapped) return;
    code.dataset.ceMapped = "1";
    const pieces = segments.length
      ? segments
      : [{ from: 0, to: raw.length, value: raw, ref: null }];
    const walker = code.ownerDocument.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    for (let node; (node = walker.nextNode());) nodes.push(node as Text);
    const groups = new Map<number, HTMLElement[]>();
    let index = 0,
      used = 0;
    for (const node of nodes) {
      const frag = code.ownerDocument.createDocumentFragment();
      let at = 0;
      while (at < node.length && index < pieces.length) {
        const piece = pieces[index],
          length = Math.min(node.length - at, piece.value.length - used);
        if (length > 0) {
          const span = frag.createSpan({ text: node.data.slice(at, at + length) });
          if (line !== undefined) span.dataset.ceCodeLine = String(line + 1);
          const atomic = !!piece.ref || piece.to - piece.from !== piece.value.length;
          span.dataset.ceOffset = String(atomic ? piece.from : piece.from + used);
          span.dataset.ceEnd = String(atomic ? piece.to : piece.from + used + length);
          if (piece.ref && !systemKey(piece.ref)) {
            span.dataset.ceRef = piece.ref;
            const group = groups.get(index) ?? [];
            group.push(span);
            groups.set(index, group);
          }
          at += length;
          used += length;
        }
        if (used === piece.value.length) {
          index++;
          used = 0;
        }
      }
      if (at < node.length) frag.append(node.data.slice(at));
      node.replaceWith(frag);
    }
    for (const group of groups.values()) {
      const range = code.ownerDocument.createRange();
      range.setStartBefore(group[0]);
      range.setEndAfter(group[group.length - 1]);
      const wrapper = createSpan({ cls: "ce-fragment-boundary" });
      wrapper.append(range.extractContents());
      range.insertNode(wrapper);
    }
  }

  private paintRefs(el: HTMLElement, path: string, active: boolean) {
    const refs = el.querySelectorAll<HTMLElement>("[data-ce-ref]");
    for (const ref of refs) {
      const name = parseRef(ref.dataset.ceRef!).name;
      const scope = this.scopeOf(name, path);
      for (const kind of ["local", "package", "external"])
        ref.classList.toggle("ce-usage-" + kind, active && scope === kind);
    }
  }
  private paint(el: HTMLElement, display: Display) {
    const active = display.active && el.dataset.ceUsagePath === display.path;
    const start = Number(el.dataset.ceLineFrom),
      end = Number(el.dataset.ceLineTo);
    const targets = active
      ? display.blocks.filter((b) => b.exports && b.start < end && b.end > start)
      : [];
    this.paintRefs(el, display.path, active);
    for (const code of el.querySelectorAll<HTMLElement>("[data-ce-code-line]")) {
      const base = display.offsets[Number(code.dataset.ceCodeLine)] ?? 0;
      const from = base + Number(code.dataset.ceOffset),
        to = base + Number(code.dataset.ceEnd);
      const matches = targets.filter((b) => b.from < to && from < b.to);
      if (!code.dataset.ceRef && matches.length) {
        const value = code.textContent ?? "";
        const points = [
          ...new Set([
            0,
            value.length,
            ...matches.flatMap((b) => [
              Math.max(0, b.from - from),
              Math.min(value.length, b.to - from),
            ]),
          ]),
        ].sort((a, b) => a - b);
        const frag = code.ownerDocument.createDocumentFragment();
        for (let i = 1; i < points.length; i++) {
          const pos = from + points[i - 1],
            s = frag.createSpan({ text: value.slice(points[i - 1], points[i]) });
          for (const b of matches)
            if (b.from <= pos && pos < b.to) s.addClass("ce-usage-" + b.scope);
        }
        code.replaceChildren(frag);
      } else if (!code.dataset.ceRef && code.childElementCount)
        code.setText(code.textContent ?? "");
      if (code.dataset.ceRef)
        for (const hit of matches) code.classList.add("ce-usage-" + hit.scope);
    }
    // Rendered prose may occupy several source lines within a single Markdown section.
    for (const old of el.querySelectorAll("[data-ce-prose-mark]"))
      old.replaceWith(old.textContent ?? "");
    if (targets.length) {
      const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      for (let n; (n = walker.nextNode());) nodes.push(n as Text);
      let cursor = display.offsets[start] ?? 0;
      const limit = display.offsets[end] ?? display.source.length;
      for (const node of nodes) {
        if (
          !node.data.trim() ||
          node.parentElement?.closest("pre,button,[data-ce-ref],.ce-rendered")
        )
          continue;
        const pos = display.source.indexOf(node.data, cursor);
        if (pos < 0 || pos + node.length > limit) continue;
        cursor = pos + node.length;
        const hits = targets.filter((b) => b.from < cursor && pos < b.to);
        if (!hits.length) continue;
        const points = [
          ...new Set([
            0,
            node.length,
            ...hits.flatMap((b) => [Math.max(0, b.from - pos), Math.min(node.length, b.to - pos)]),
          ]),
        ].sort((a, b) => a - b);
        const frag = el.ownerDocument.createDocumentFragment();
        for (let i = 1; i < points.length; i++) {
          const covered = hits.filter(
            (b) => b.from <= pos + points[i - 1] && pos + points[i - 1] < b.to,
          );
          const text = node.data.slice(points[i - 1], points[i]);
          if (!covered.length) {
            frag.append(text);
            continue;
          }
          const mark = frag.createSpan({ text });
          mark.dataset.ceProseMark = "1";
          for (const b of covered) mark.addClass("ce-usage-" + b.scope);
        }
        node.replaceWith(frag);
      }
    }
  }
}
