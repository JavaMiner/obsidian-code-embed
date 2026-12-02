import { findFences, frontmatterEnd } from "./action-markdown";
import { isMap, isScalar, isSeq, parseDocument, stringify, type Node } from "yaml";

export function dataSelector(ref: string) {
  const json = /^([^{}#<>|`]*?)(\{\{?)([^{}]+?)(\}\}?)$/.exec(ref);
  if (json && json[2].length === json[4].length)
    return {
      name: json[1],
      range: ref.slice(json[1].length),
      format: "json",
      inner: json[2].length === 2,
      path: json[3],
    };
  const yaml = /^(?:(.+?\.ya?ml)(?=\.)|([^|]+)\|)?(\.{1,2})([^./#:<>`|()][^{}|#:<>`()]*)$/.exec(
    ref,
  );
  if (yaml)
    return {
      name: yaml[1] ?? yaml[2] ?? "",
      range: yaml[3] + yaml[4],
      format: "yaml",
      inner: yaml[3].length === 2,
      path: yaml[4],
    };
}

export function selectData(source: string, range: string) {
  const spec = dataSelector(range);
  if (!spec) throw new Error("Invalid data selector: " + range);
  const keys = spec.path.split("/").map((key) => key.replace(/~1/g, "/").replace(/~0/g, "~"));
  const regions = findFences(source)
    .filter((f) => f.language === spec.format || (spec.format === "yaml" && f.language === "yml"))
    .map((f) => ({ offset: f.bodyStart, text: source.slice(f.bodyStart, f.bodyEnd) }));
  const front = frontmatterEnd(source);
  if (front && spec.format === "yaml") {
    const start = source.indexOf("\n") + 1;
    regions.unshift({
      offset: start,
      text: source.slice(start, front).replace(/^(?:---|\.\.\.)[ \t]*\r?\n?$/m, ""),
    });
  }
  if (!regions.length) regions.push({ offset: 0, text: source });
  for (const region of regions) {
    if (spec.format === "json") JSON.parse(region.text);
    const doc = parseDocument(region.text);
    if (doc.errors.length) throw doc.errors[0];
    let node: Node | null | undefined = doc.contents;
    let keyStart = 0;
    for (const key of keys) {
      if (isMap(node)) {
        const pair = node.items.find((p) => isScalar(p.key) && String(p.key.value) === key);
        if (!pair || !isScalar(pair.key)) {
          node = undefined;
          break;
        }
        keyStart = pair.key.range?.[0] ?? 0;
        node = pair.value as Node;
      } else if (isSeq(node) && /^(0|[1-9]\d*)$/.test(key)) {
        node = node.items[Number(key)] as Node | undefined;
        keyStart = node?.range?.[0] ?? 0;
      } else {
        node = undefined;
        break;
      }
    }
    if (!node?.range) continue;
    const value: unknown = node.toJS(doc);
    const key = keys[keys.length - 1];
    let text: string;
    if (spec.inner && typeof value === "string") text = value;
    else if (spec.format === "json")
      text = JSON.stringify(spec.inner ? value : { [key]: value }, null, 2);
    else text = stringify(spec.inner ? value : { [key]: value }).trimEnd();
    return {
      text,
      from: region.offset + (spec.inner ? node.range[0] : keyStart),
      to: region.offset + node.range[1],
    };
  }
  throw new Error("Data path not found: " + spec.path);
}
