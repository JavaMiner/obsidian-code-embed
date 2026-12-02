import { dataSelector, selectData } from "./data-selector";
import { noteReferences } from "./action-markdown";
import { parseRef, fragmentLines, tagOffsets } from "./fragments";
import { systemKey } from "./system-variables";

export type UsageScope = "local" | "external" | "package";
export interface Citation {
  selector: string;
  scope: UsageScope;
}
export interface UsageBlock {
  from: number;
  to: number;
  start: number;
  end: number;
  imports: boolean;
  exports: boolean;
  local: boolean;
  scope: UsageScope;
}
export function fragmentOffsets(text: string, selector: string) {
  if (dataSelector(selector)) {
    const { from, to } = selectData(text, selector);
    return { from, to };
  }
  const tag = /^<<?([\w:.-]+)>>?$/.exec(selector);
  let from, to;
  if (tag) {
    const span = tagOffsets(text, tag[1]);
    from = selector.startsWith("<<") ? span.innerFrom : span.from;
    to = selector.startsWith("<<") ? span.innerTo : span.to;
  } else {
    const span = fragmentLines(text, selector);
    const lines = [0, ...Array.from(text.matchAll(/\n/g), (m) => m.index + 1)];
    from = lines[span.start] ?? text.length;
    to = lines[span.end] !== undefined ? Math.max(from, lines[span.end] - 1) : text.length;
  }
  return { from, to };
}
export function blockUsage(
  source: string,
  externalSelectors: Iterable<string | Citation>,
  scopeOf: (name: string) => UsageScope | undefined = () => "package",
) {
  const offsets = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === "\n") offsets.push(i + 1);
  function lineAt(pos: number) {
    let lo = 0,
      hi = offsets.length;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >>> 1;
      if (offsets[mid] <= pos) lo = mid;
      else hi = mid;
    }
    return lo;
  }
  const result: UsageBlock[] = [];
  function add(from: number, to: number, imports: boolean, scope: UsageScope) {
    result.push({
      from,
      to,
      start: lineAt(from),
      end: lineAt(Math.max(from, to - 1)) + 1,
      imports,
      exports: !imports,
      local: scope === "local",
      scope,
    });
  }
  function target(selector: string, scope: UsageScope, text = source, base = 0) {
    const { from, to } = fragmentOffsets(text, selector);
    add(base + from, base + to, false, scope);
  }
  for (const match of noteReferences(source)) {
    if (systemKey(match.ref)) continue;
    const p = parseRef(match.ref),
      scope = p.name === "." ? "local" : scopeOf(p.name);
    if (!scope) continue;
    add(match.from, match.to, true, scope);
    if (scope !== "local") continue;
    try {
      if (match.local !== null && !p.range.startsWith("`") && !/^\d+-/.test(p.range)) {
        const base = match.sectionStart;
        try {
          target(p.range, "local", match.local, base);
          continue;
        } catch {
          /* Try the enclosing note. */
        }
      }
      target(p.range, "local");
    } catch {
      /* An unresolved selector has no target to mark. */
    }
  }
  for (const selector of externalSelectors) {
    try {
      if (typeof selector === "string") target(selector, "external");
      else target(selector.selector, selector.scope);
    } catch {
      /* Missing target. */
    }
  }
  return result;
}
