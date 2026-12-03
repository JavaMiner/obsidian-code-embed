import { unzipSync, strFromU8 } from "fflate";
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadBundle, hostFixture } from "./bundle";
import type { App, MarkdownPostProcessorContext, MarkdownView, TFile } from "obsidian";
import type { EditorView } from "@codemirror/view";
const { context: ctx, api, Plugin } = loadBundle();
const { REF_RE, formatEmbed, rewriteText } = api;
type Note = TFile & { body: string };
function fixture(notes: Record<string, string>) {
  const files = Object.entries(notes).map(([path, body]) =>
    hostFixture<Note>({
      path,
      body,
      name: path.split("/").pop(),
      extension: "md",
      basename: path.split("/").pop()!.replace(/\.md$/, ""),
    }),
  );
  const plugin = new Plugin();
  plugin.cache = new Map();
  plugin.app = hostFixture<App>({
    vault: {
      getFiles: () => files,
      getMarkdownFiles: () => files,
      getAbstractFileByPath: (path: string) => files.find((f) => f.path === path),
      cachedRead: async (file: Note) => file.body,
    },
    workspace: { getActiveViewOfType: () => null },
    metadataCache: {
      getFirstLinkpathDest: (name: string) => files.find((f) => f.basename === name),
    },
  });
  return { plugin, files };
}

test("canonical forms, legacy input and native embeds", () => {
  for (const ref of [
    "S",
    "S:3-8",
    "S#Style",
    "S##Style",
    "S##R#Style",
    "S<x>",
    "S<<x>>",
    ":3-8",
    "#Style",
    "##Style(English)",
    "<x>",
    "<<x>>(English)",
  ]) {
    assert.equal(formatEmbed(ref), "![" + ref + "]");
  }
  for (const raw of ["![[S:##Style]]", "$[S:##Style]", "![.:##Style]"])
    assert.equal(REF_RE().test(raw), false);
  for (const raw of ["![alt](image.png)", "![alt][image]"]) assert.equal(REF_RE().test(raw), false);
  assert.equal(rewriteText("![[Note#Head]] ![[Image.png]]", () => "Other").count, 0);
  assert.equal(
    rewriteText("$[.:##Old(a)] ![S##Old(a)]", (r) => r.replace("Old", "New")).text,
    "$[.:##Old(a)] ![S##New(a)]",
  );
});

test("named and local selectors expand through the same public entry point", async () => {
  const text = "# Summary\nbefore <tone>calm</tone> after\n## Detail\nthree\n# Next\nfour";
  const { plugin } = fixture({
    "Report.md": text,
    "Start.md": "one\ntwo\nthree",
    "3-8.md": "numeric name",
  });
  const cases = [
    ["![Report]", text],
    ["![Report#Summary]", text.split("\n# Next")[0]],
    ["![Report##Summary#Detail]", "three"],
    ["![Report<tone>]", "<tone>calm</tone>"],
    ["![Report<<tone>>]", "calm"],
    ["![Report:3-4]", "## Detail\nthree"],
    ["![:2-3]", "two\nthree"],
    ["![3-8]", "numeric name"],
  ];
  for (const [reference, expected] of cases)
    assert.equal(await plugin.expand(reference, "Start.md"), expected, reference);
  assert.equal(
    await plugin.expand("![:2-3]", "Start.md", [], false, "block\nsecond\nthird"),
    "two\nthree",
  );
  const local = "![<tone>] then <tone>first</tone> followed by another tag";
  const { plugin: localPlugin } = fixture({ "Local.md": local });
  assert.equal(await localPlugin.expand("![<tone>]", "Local.md"), "<tone>first</tone>");
});

test("Markdown and XML expand identically with explicit forwarding", async () => {
  const body = "Reply in $1. Tone: ${2:neutral}.";
  const { plugin } = fixture({
    "A.md": "## H\n" + body + "\n## Next\n<x>" + body + "</x>",
    "B.md": "## H\n![A:##H($1)]\n![A:<<x>>]",
  });
  for (const raw of ["![##H(English)]", "![<<x>>(English)]"])
    assert.equal(await plugin.expand(raw, "A.md"), "Reply in English. Tone: neutral.");
  for (const raw of ["![[A:##H]]", "$[##H]", "![.:<<x>>]"]) {
    assert.equal(await plugin.expand(raw, "A.md"), raw);
    assert.equal(plugin.rawRefs(raw).length, 0);
  }
  assert.equal(
    await plugin.expand("![B:##H(English)]", "A.md"),
    "Reply in English. Tone: neutral.\nReply in $1. Tone: neutral.",
  );
});

test("package scope, ambiguity, traversal, nested roots and local import context", async () => {
  const { plugin } = fixture({
    "P/_code-embed-root.md": "",
    "P/Start.md": "",
    "P/A/Style.md": "## Tone\n![##Local]\n## Local\nA",
    "P/B/Style.md": "B",
    "P/N/_code-embed-root.md": "",
    "P/N/Hidden.md": "inner",
    "Archive/Outside.md": "outside",
  });
  const render = (ref: string) => plugin.expand("![" + ref + "]", "P/Start.md");
  assert.equal(await render("A/Style:##Tone"), "A");
  assert.match(await render("Style"), /ambiguous.*P.*A\/Style.md, B\/Style.md/);
  for (const ref of [
    "Hidden",
    "N/Hidden",
    "Outside",
    "../Archive/Outside",
    "A/../../Archive/Outside",
    "A\\Style",
    "_code-embed-root",
    "N/_code-embed-root.md",
  ])
    assert.match(await render(ref), /not found in package.*package: P/);
  assert.equal(await plugin.expand("![Hidden]", "P/N/Entry.md"), "inner");
  assert.match(await plugin.expand("![Style]", "P/N/Entry.md"), /package: P\/N/);
  assert.equal(await plugin.expand("![Outside]", "unmarked.md"), "outside");
});

test("moving a package preserves root-relative paths; unmarking restores vault lookup", async () => {
  const { plugin, files } = fixture({
    "P/_code-embed-root.md": "",
    "P/Start.md": "",
    "P/Sub/Style.md": "ok",
    "Archive/Outside.md": "outside",
  });
  for (const folder of ["P", "Moved/P"]) {
    assert.equal(await plugin.expand("![Sub/Style]", folder + "/Start.md"), "ok");
    assert.match(await plugin.expand("![Outside]", folder + "/Start.md"), /not found in package/);
    if (folder === "P") {
      for (const file of files.filter((f) => f.path.startsWith("P/")))
        file.path = "Moved/" + file.path;
      plugin.packageIndex = null;
    }
  }
  files.splice(
    files.findIndex((f) => f.name === "_code-embed-root.md"),
    1,
  );
  plugin.packageIndex = null;
  assert.equal(await plugin.expand("![Outside]", "Moved/P/Start.md"), "outside");
});

test("moving a source out of a package reports a lost binding", async () => {
  const { plugin, files } = fixture({
    "Other/Style.md": "wrong",
    "P/Style.md": "right",
    "P/_code-embed-root.md": "",
    "P/Start.md": "![Style]",
  });
  const src = files.find((f) => f.basename === "Start")!;
  assert.equal(await plugin.expand(src.body, src.path), "right");
  src.path = "Start.md";
  plugin.packageIndex = null;
  plugin.saveData = async () => {};
  plugin.invalidate = plugin.scheduleValidate = () => {};
  await plugin.trackMovedSources(src, "P/Start.md");
  assert.match(await plugin.expand(src.body, src.path), /lost its target/);
});

test("numbered and joined arguments are shared by XML and Markdown", async () => {
  const body = "$1 / $9 / $* / ${2:fallback}";
  const { plugin } = fixture({ "F.md": "## H\n" + body + "\n## End\n<x>" + body + "</x>" });
  const args = '(one, "", 3, 4, 5, 6, 7, 8, nine)';
  for (const selector of ["##H", "<<x>>"])
    assert.equal(
      await plugin.expand("![" + selector + args + "]", "F.md"),
      "one / nine / one, , 3, 4, 5, 6, 7, 8, nine / fallback",
    );
});

test("package-aware Rename changes only references to the old target", async () => {
  const { plugin, files } = fixture({
    "P/_code-embed-root.md": "",
    "Q/_code-embed-root.md": "",
    "P/Start.md": "![Style:#Tone] ![Sub/Style:##Tone] ![[Style]]",
    "Q/Start.md": "![Style:##Tone]",
    "P/Sub/New.md": "## Tone\nP",
    "Q/Style.md": "Q",
  });
  plugin.app.vault.process = async (f, update) => {
    const note = f as Note;
    return (note.body = update(note.body));
  };
  plugin.withRenameMute = (cb) => cb();
  await plugin.renameFileRefs(
    files.find((f) => f.basename === "New")!,
    "P/Sub/Style.md",
  );
  assert.equal(
    files.find((f) => f.path === "P/Start.md")!.body,
    "![New#Tone] ![Sub/New##Tone] ![[Style]]",
  );
  assert.equal(files.find((f) => f.path === "Q/Start.md")!.body, "![Style:##Tone]");
});

test("system variables use the entry note and its package across nested fragments", async (t) => {
  const { plugin } = fixture({
    "P/_code-embed-root.md": "",
    "P/Entry.md": "",
    "P/lib/Fragment.md": "![<<sys:note>>] / ![<sys:package>] / ![<<sys:folder>>]",
  });
  plugin.app.vault.getName = () => "Vault";
  const previous = ctx.navigator;
  t.after(() => {
    ctx.navigator = previous;
  });
  ctx.navigator = { language: "pl-PL" };
  assert.equal(await plugin.expand("![lib/Fragment]", "P/Entry.md"), "Entry / P / P");
  assert.equal(await plugin.resolve("<<sys:locale>>", "P/Entry.md"), "pl-PL");
  assert.equal(await plugin.resolve("<<sys:package>>", "Outside.md"), "");
  await assert.rejects(
    plugin.resolve("<<sys:missing>>", "P/Entry.md", [], false, null, undefined, {
      failOnError: true,
    }),
    /sys:missing/,
  );
});

test("renaming a reference in the active editor changes only its range in the unsaved buffer", async () => {
  const { plugin, files } = fixture({ "Long.md": "stale contents" });
  const text = "Untouched\nnew text ![Old] after";
  let transaction: unknown;
  plugin.app.workspace.getActiveViewOfType = () =>
    hostFixture({
      file: files[0],
      getMode: () => "source",
      editor: {
        getValue: () => text,
        transaction: (tx: unknown) => {
          transaction = tx;
        },
      },
    });
  const res = await plugin.rewriteAll((ref) => (ref === "Old" ? "New" : null));
  assert.equal(res.refs, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(transaction)), {
    changes: [{ from: { line: 1, ch: 9 }, to: { line: 1, ch: 15 }, text: "![New]" }],
  });
});
test("source root stays fixed when an unmarked entry imports a marked note", async () => {
  const { plugin } = fixture({
    "Entry.md": "",
    "P/_code-embed-root.md": "",
    "P/Bridge.md": "![Outside]",
    "Else/Outside.md": "ok",
  });
  assert.equal(await plugin.expand("![Bridge]", "Entry.md"), "ok");
  assert.match(await plugin.expand("![Outside]", "P/Bridge.md"), /not found in package/);
});

test("marked folders resolve existing includes throughout the package", async () => {
  const { plugin } = fixture({
    "Library/Prompts/_code-embed-root.md": "",
    "Library/Prompts/Tasks/Today/Start.md": "",
    "Library/Prompts/Templates/Common/Style.md":
      "## Tone\n![<<voice>>]\n## Data\n<voice>![Words:<<word>>]</voice>",
    "Library/Prompts/Shared/Vocabulary/Words.md": "<word>hello</word>",
    "Library/Prompts/Private/_code-embed-root.md": "",
    "Library/Prompts/Private/Common/Style.md": "private",
    "Archive/Common/Style.md": "outside",
  });
  const expand = (ref: string) =>
    plugin.expand("![" + ref + "]", "Library/Prompts/Tasks/Today/Start.md");
  for (const name of [
    "Style",
    "Templates/Common/Style",
    "Common/Style",
    "Library/Prompts/Templates/Common/Style.md",
    "style",
  ]) {
    assert.equal(await expand(name + ":##Tone"), "hello");
    assert.equal(await expand(name + ":<voice>"), "<voice>hello</voice>");
  }
  for (const name of ["Private/Common/Style", "Archive/Common/Style", "../Archive/Common/Style"])
    assert.match(await expand(name), /not found in package/);
});

test("shortened paths report duplicates and package-relative paths take priority", async () => {
  const { plugin } = fixture({
    "P/_code-embed-root.md": "",
    "P/Start.md": "",
    "P/A/Common/Style.md": "A",
    "P/B/Common/Style.md": "B",
    "P/Pick.md": "vault path",
    "P/P/Pick.md": "package path",
  });
  assert.match(
    await plugin.expand("![common/style]", "P/Start.md"),
    /ambiguous.*A\/Common\/Style.md, B\/Common\/Style.md/,
  );
  assert.equal(await plugin.expand("![P/Pick]", "P/Start.md"), "package path");
});

const products = [
  "# Products",
  "- <bi>Bioderma Sensibio Gel Moussant</bi>",
  "  (micellar gel for sensitive skin, 500 ml): https://gemini.pl/bioderma",
  "- <lon>L'Oréal Revitalift Laser</lon> night cream with retinol and niacinamide, 50 ml",
  "- <lod>L'Oréal Paris Revitalift Clinical</lod> rozświetlający cream with vitamin C and SPF 50",
  "",
  "# Directions",
  "- ![<<bi>>] - usually before bed, before applying ![[.:<<lon>>]]",
  "- ![<<lon>>] - at night, most days",
].join("\n");

test("same-note list items expand XML selectors in prose and bash blocks", async () => {
  const path = "Prompts/Notes/Routine.md";
  const expected = products
    .replace("![<<bi>>]", "Bioderma Sensibio Gel Moussant")
    .replaceAll("![<<lon>>]", "L'Oréal Revitalift Laser");
  for (const marked of [false, true]) {
    const notes: Record<string, string> = marked ? { "Prompts/_code-embed-root.md": "" } : {};
    const { plugin } = fixture({ ...notes, [path]: products });
    assert.equal(await plugin.expand(products, path), expected);
    assert.equal(await plugin.expand(products, path, [], false, products), expected);
    // A newly opened editor can provide its block before Obsidian exposes a file path.
    assert.equal(await plugin.expand(products, "", [], false, products), expected);
  }
});

test("reading view restores two XML selectors split by Markdown HTML processing", async () => {
  const path = "Prompts/Notes/Routine.md";
  const { plugin } = fixture({ [path]: products, "Prompts/_code-embed-root.md": "" });
  ctx.NodeFilter = { SHOW_TEXT: 4 };
  const parent = {
    closest: (selector: string): object | null => (selector.startsWith("p,") ? parent : null),
  };
  const nodes = ["- ![<", ">] - usually before bed", "- ![<", ">] - at night"].map((data) => ({
    data,
    length: data.length,
    parentElement: parent,
  }));
  let index = 0;
  const restored: unknown[] = [];
  const root = {
    textContent: nodes.map((node) => node.data).join(""),
    ownerDocument: {
      createTreeWalker: () => ({ nextNode: () => nodes[index++] }),
      createElement: () => ({}),
      createRange: () => ({
        start: [] as number[],
        end: [] as number[],
        setStart(node: (typeof nodes)[number], offset: number) {
          this.start = [nodes.indexOf(node), offset];
        },
        setEnd(node: (typeof nodes)[number], offset: number) {
          this.end = [nodes.indexOf(node), offset];
        },
        deleteContents() {},
        insertNode(host: { start: number[]; end: number[] }) {
          host.start = this.start;
          host.end = this.end;
        },
      }),
    },
  };
  plugin.renderMarkdownRef = async (host, ref, sourcePath) => {
    const range = hostFixture<{ start: number[]; end: number[] }>(host);
    restored.push([range.start, range.end, await plugin.resolve(ref, sourcePath)]);
  };
  await plugin.restoreTagEmbeds(
    hostFixture<HTMLElement>(root),
    path,
    hostFixture<MarkdownPostProcessorContext>({
      getSectionInfo: () => ({
        text: products.split("\n").slice(-2).join("\n"),
        lineStart: 7,
        lineEnd: 8,
      }),
    }),
  );
  assert.deepEqual(restored, [
    [[2, 2], [3, 2], "L'Oréal Revitalift Laser"],
    [[0, 2], [1, 2], "Bioderma Sensibio Gel Moussant"],
  ]);
});

test("reading view unwraps a single paragraph without losing inline markup", async () => {
  const path = "Prompt.md";
  const { plugin } = fixture({ [path]: "<source_file>js ce-test.js</source_file>" });
  const text = { textContent: "js ce-test.js" };
  const inlineCode = { tagName: "CODE" };
  const replacements: unknown[][] = [];
  const paragraph = {
    matches: (selector: string) => selector === "p",
    childNodes: [text, inlineCode],
    replaceWith: (...nodes: unknown[]) => replacements.push(nodes),
  };
  const host = {
    dataset: {},
    classList: { remove() {}, add() {}, toggle() {} },
    removeAttribute() {},
    replaceChildren() {},
  };
  plugin.renderMd = async (markdown, el) => {
    assert.equal(markdown, "js ce-test.js");
    Object.assign(el, {
      firstElementChild: paragraph,
      childElementCount: replacements.length ? 2 : 1,
    });
  };
  const renderContext = hostFixture<MarkdownPostProcessorContext>({ addChild() {} });
  await plugin.renderMarkdownRef(
    hostFixture<HTMLElement>(host),
    "<<source_file>>",
    path,
    renderContext,
  );
  await plugin.renderMarkdownRef(
    hostFixture<HTMLElement>({ ...host, dataset: {} }),
    "<<source_file>>",
    path,
    renderContext,
  );
  assert.deepEqual(replacements, [[text, inlineCode]]);
});

test("Live Preview unwraps inline embeds before measuring the widget", async () => {
  const path = "Prompt.md";
  const { plugin } = fixture({ [path]: "<source_file>js ce-test.js</source_file>" });
  const text = { textContent: "js ce-test.js" };
  let rendered;
  ctx.createEl = (tag: string) => ({
    tag,
    dataset: {},
    classList: { toggle() {} },
  });
  plugin.addChild = (child) => child;
  plugin.renderMd = async (markdown, el) => {
    assert.equal(markdown, text.textContent);
    Object.assign(el, {
      childElementCount: 1,
      firstElementChild: {
        matches: (selector: string) => selector === "p",
        childNodes: [text],
        replaceWith: (...nodes: unknown[]) => {
          rendered = nodes;
        },
      },
    });
  };
  try {
    const widget = new api.MarkdownEmbedWidget(plugin, "<<source_file>>", path, 0, false);
    const host = widget.toDOM(hostFixture<EditorView>({ requestMeasure() {} }));
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(hostFixture<{ tag: string }>(host).tag, "span");
    assert.deepEqual(rendered, [text]);
  } finally {
    delete ctx.createEl;
  }
});

test("block actions resolve nested references and use the unsaved note snapshot", async () => {
  const { plugin } = fixture({ "A.md": "## Start\nstale", "B.md": "## Step\n![A:##Start]" });
  const rules = {
    source: { path: "A.md", text: "## Start\ncurrent" },
  };
  assert.equal(
    await plugin.expand("![B:##Step]", "A.md", [], false, null, undefined, rules),
    "current",
  );
});

test("Permanent distinguishes errors in source text from unresolved references", async () => {
  const { plugin } = fixture({ "Example.md": "[error: expected output]" });
  const rules = { failOnError: true };
  const expand = (source: string) =>
    plugin.expand(source, "Example.md", [], false, null, undefined, rules);
  assert.equal(await expand("![Example]"), "[error: expected output]");
  await assert.rejects(expand("![Missing]"));
});

test("new broken references wait for the caret to leave, including through imports", async () => {
  const { plugin, files } = fixture({ "Edit.md": "![Half]", "Uses.md": "![Edit]" });
  const typed = files[0];
  let cursor = 4;
  Object.assign(plugin.app.workspace, {
    getActiveViewOfType: () => ({
      file: typed,
      getMode: () => "source",
      editor: {
        getValue: () => typed.body,
        listSelections: () => [{ head: { line: 0, ch: cursor } }],
        posToOffset: (position: { ch: number }) => position.ch,
      },
    }),
  });
  plugin.previousBrokenReferences = new Set();
  const alerts: string[] = [];
  plugin.notifyBroken = (list) => {
    alerts.push(...list.map((e) => e.file.path));
  };
  await plugin.validate(false);
  assert.deepEqual(alerts, []);
  cursor = typed.body.length;
  await plugin.validate(false);
  assert.deepEqual(alerts.sort(), ["Edit.md", "Uses.md"]);
  await plugin.validate(false);
  assert.equal(alerts.length, 2);
});

for (const change of ["move across packages", "rename file", "rename heading", "rename tag"]) {
  test("validation reports a broken reference after " + change, async () => {
    const selector = change === "rename tag" ? "<<voice>>" : "##Tone";
    const { plugin, files } = fixture({
      "P/_code-embed-root.md": "",
      "Q/_code-embed-root.md": "",
      "P/Entry.md": "![Source:" + selector + "]",
      "P/Source.md": "## Tone\n<voice>text</voice>",
    });
    const source = files.find((f) => f.basename === "Source")!;
    const warnings: string[] = [];
    plugin.notifyBroken = (items) => {
      warnings.push(...items.map((it) => it.ref));
    };
    plugin.scheduleValidate = () => {};
    await plugin.validate(true);
    assert.equal(plugin.previousBrokenReferences?.size, 0);
    await plugin.withRenameMute(async () => {
      if (change === "move across packages") source.path = "Q/Source.md";
      else if (change === "rename file")
        Object.assign(source, { path: "P/New.md", name: "New.md", basename: "New" });
      else source.body = source.body.replaceAll(change === "rename tag" ? "voice" : "Tone", "new");
      plugin.cache.clear();
      plugin.rawReferences.clear();
      plugin.packageIndex = null;
    });
    await plugin.validate(false);
    assert.deepEqual(warnings, ["Source:" + selector]);
  });
}

test("a hidden package description resolves local headings and creates a visible snapshot", async () => {
  const { plugin } = fixture({});
  const path = "Prompts/.code-embed-root.md";
  const source = "![##Title]\n\n## Title\nUpdated";
  const notes = new Map<string, string>();
  plugin.settings.snapshotTemplate = "[name].v[version].md";
  Object.assign(plugin.app.vault, {
    adapter: {
      exists: async (name: string) => notes.has(name),
      read: async () => "## Title\nOlder",
    },
    create: async (name: string, body: string) => {
      notes.set(name, body);
      return { path: name };
    },
  });
  let opened = "";
  const leaf = hostFixture<import("obsidian").WorkspaceLeaf>({
    openFile: async (file: TFile) => {
      opened = file.path;
    },
  });
  await plugin.actions.runDocument("permanent", path, source, leaf, () => true);
  assert.equal(opened, "Prompts/code-embed-root.v1.md");
  assert.equal(notes.get(opened), "Updated\n\n## Title\nUpdated");
  assert.ok(!notes.has(path));
});

test("the note lock opens distinct sibling snapshots and never overwrites the source", async () => {
  const { plugin, files } = fixture({
    "P/_code-embed-root.md": "",
    "P/Part.md": "expanded",
    "P/test.md": "~~~java\n![Part]\n~~~",
    "P/test.v1.md": "existing",
  });
  const original = files.find((file) => file.basename === "test")!;
  const stored = new Map(files.map((file) => [file.path, file.body]));
  const opened: string[] = [];
  plugin.settings.snapshotTemplate = "[name].v[version].md";
  plugin.settings.blockActionKinds = "markdown";
  Object.assign(plugin.app.workspace, { getLeavesOfType: () => [] });
  Object.assign(plugin.app.vault, {
    read: async (file: TFile) => stored.get(file.path),
    adapter: { exists: async (path: string) => stored.has(path) },
    create: async (path: string, text: string) => {
      assert.ok(!stored.has(path));
      stored.set(path, text);
      return { path };
    },
  });
  const view = hostFixture<MarkdownView>({
    file: original,
    getMode: () => "preview",
    leaf: {
      openFile: async (file: TFile) => {
        opened.push(file.path);
      },
    },
  });
  await Promise.all([plugin.actions.run(view, "permanent"), plugin.actions.run(view, "permanent")]);
  assert.deepEqual(opened.sort(), ["P/test.v2.md", "P/test.v3.md"]);
  assert.equal(stored.get("P/test.v2.md"), "~~~java\nexpanded\n~~~");
  assert.equal(stored.get("P/test.v1.md"), "existing");
  assert.equal(stored.get(original.path), original.body);
  stored.set(original.path, "![Part] ![Missing]");
  await assert.rejects(plugin.actions.run(view, "permanent"), /Missing/);
  assert.equal(stored.has("P/test.v4.md"), false);
});

test("a chain can cross many fragments within a package and still reports a cycle", async () => {
  const notes: Record<string, string> = { "P/.code-embed-root.md": "", "P/End.md": "done" };
  for (let i = 0; i < 30; i++)
    notes["P/N" + i + ".md"] = i === 29 ? "![End]" : "![N" + (i + 1) + "]";
  const { plugin, files } = fixture(notes);
  assert.equal(await plugin.expand("![N0]", "P/Entry.md"), "done");
  files.find((f) => f.name === "End.md")!.body = "![N0]";
  plugin.cache.clear();
  assert.match(await plugin.expand("![N0]", "P/Entry.md"), /cycl/i);
});

test("package paths, named arguments and fenced block selectors compose", async () => {
  const { plugin } = fixture({
    "P/.code-embed-root.md": "",
    "P/a/Start.md": "",
    "P/a/Parent.md": "![../variants/Child``pl(tone=${tone:direct})]",
    "P/variants/Child.md": "~~~md en\nEnglish\n~~~\n````md pl\nTone: ${tone:direct}\n````",
    "P/x/Child.md": "wrong note",
  });
  const expand = (s: string) => plugin.expand(s, "P/a/Start.md");
  assert.equal(await expand("![./Parent(tone=formal)]"), "Tone: formal");
  assert.equal(await expand("![./Parent]"), "Tone: direct");
  assert.equal(await expand("![/variants/Child`]"), "~~~md en\nEnglish\n~~~");
  assert.equal(await expand("![/variants/Child``]"), "English");
  assert.equal(await expand("![/variants/Child`[2]]"), "````md pl\nTone: direct\n````");
  assert.match(await expand("![./Child]"), /not found/);
  assert.match(await expand("![../../variants/Child]"), /not found/);
});

test("structured selectors distinguish members, values and parent-note paths", async () => {
  const { plugin } = fixture({
    "P/.code-embed-root.md": "",
    "P/Sub/Prompt.md": '---\nhost:\n  port: 443\n---\n~~~json\n{"host":{"port":80}}\n~~~',
    "P/Config.json": '{"host":{"port":"local"}}',
    "P/Settings.md": "---\nhost:\n  port: 443\n---\n",
    "P/Config.yaml": "host:\n  port: false",
    "P/Note.md": "parent",
  });
  const expand = (ref: string) => plugin.expand("![" + ref + "]", "P/Sub/Prompt.md");
  assert.deepEqual(JSON.parse(await expand("{host/port}")), { port: 80 });
  assert.equal(await expand("{{host/port}}"), "80");
  assert.equal(await expand(".host/port"), "port: 443");
  assert.equal(await expand("..host/port"), "443");
  assert.equal(await expand("../Note"), "parent");
  assert.equal(await expand("/Config.json{{host/port}}"), "local");
  assert.equal(await expand("/Config.yaml|..host/port"), "false");
  assert.equal(await expand("/Config.yaml..host/port"), "false");
  assert.equal(await expand("/Config.yaml:.host/port"), "port: false");
  assert.equal(await expand("Settings.md:.host/port"), "port: 443");
  assert.equal(await expand("Settings.md:..host/port"), "443");
  assert.equal(await expand("Settings.md|.host/port"), "port: 443");
  assert.equal(await expand("/Config.yaml.host/port"), "port: false");
  assert.match(await expand("{{host/missing}}"), /Data path not found/);
});

test("export produces raw package bytes or independently expanded My Prompt entries", async () => {
  const { plugin, files } = fixture({
    "P/.code-embed-root.md": "package",
    "P/Prompt.md": "port ![Config{{host/port}}]",
    "P/Config.md": '~~~json\n{"host":{"port":8080}}\n~~~',
    "P/Nested/.code-embed-root.md": "",
    "P/Nested/Private.md": "private",
  });
  plugin.app.vault.read = async (f) => files.find((file) => file.path === f.path)!.body;
  const bytes = (s: string) => new TextEncoder().encode(s).buffer;
  plugin.app.vault.readBinary = async (f) => bytes(await plugin.app.vault.read(f));
  plugin.app.vault.adapter = hostFixture({ readBinary: async () => bytes("package") });
  ctx.Blob = Blob;
  const json = await plugin.actions.exportPackage("P", "json");
  const prompts = JSON.parse(await json.text()) as { title: string; text: string }[];
  assert.deepEqual(
    prompts.map((p) => p.title),
    ["Config", "Prompt"],
  );
  assert.deepEqual(prompts[1], {
    title: "Prompt",
    text: "port 8080",
    autoExecute: false,
    usePlaceholders: false,
  });
  const archive = unzipSync(
    new Uint8Array(await (await plugin.actions.exportPackage("P", "zip")).arrayBuffer()),
  );
  assert.deepEqual(Object.keys(archive).sort(), [".code-embed-root.md", "Config.md", "Prompt.md"]);
  assert.equal(strFromU8(archive["Prompt.md"]), "port ![Config{{host/port}}]");
  files.find((f) => f.basename === "Prompt")!.body = "![Missing]";
  await assert.rejects(plugin.actions.exportPackage("P", "json"), /Prompt.md.*Missing/);
});

test("Prolly Library groups expanded prompts and preserves identity across exports", async () => {
  const { plugin } = fixture({
    "P/.code-embed-root.md": "",
    "P/Shared.md": "shared",
    "P/Tasks/Deep/Reply.md": "![Shared]",
    "P/Nested/.code-embed-root.md": "",
    "P/Nested/Private.md": "private",
  });
  Object.assign(ctx, { Blob, TextEncoder, crypto: globalThis.crypto });
  plugin.app.vault.getName = () => "Test vault";
  plugin.app.vault.read = (f) => plugin.app.vault.cachedRead(f);
  const load = async () =>
    JSON.parse(await (await plugin.actions.exportPackage("P", "prolly")).text()) as {
      format: string;
      prompts: { id: string; folder: string; title: string; text: string }[];
    };
  const data = await load();
  assert.equal(data.format, "prolly");
  assert.deepEqual(
    data.prompts.map((p) => [p.folder, p.title, p.text]),
    [
      ["P", "Shared", "shared"],
      ["P/Tasks", "Deep/Reply", "shared"],
    ],
  );
  assert.match(data.prompts[0].id, /^[A-Za-z0-9_-]{1,40}$/);
  assert.notEqual(data.prompts[0].id, data.prompts[1].id);
  assert.deepEqual(
    (await load()).prompts.map((p) => p.id),
    data.prompts.map((p) => p.id),
  );
});

test("named YAML fields select one block and preserve dotted block names", async () => {
  const { plugin } = fixture({
    "P/.code-embed-root.md": "",
    "P/Prompt.md": "",
    "P/Config.md":
      "~~~yaml other\nport: 80\n~~~\n~~~yaml api\nport: 443\n~~~\n~~~md api.port\nexample\n~~~",
  });
  const expand = (ref: string) => plugin.expand("![" + ref + "]", "P/Prompt.md");
  assert.equal(await expand("Config\x60api.port"), "~~~md api.port\nexample\n~~~");
  assert.equal(await expand("Config\x60api|.port"), "port: 443");
  assert.equal(await expand("Config\x60api..port"), "443");
  assert.equal(await expand("Config\x60other.port"), "port: 80");
});

test("source ZIP and both JSON exports import nested prompt paths", async () => {
  const { plugin, files } = fixture({
    "P/.code-embed-root.md": "description",
    "P/A/B.md": "![Shared]",
    "P/Shared.md": "instruction",
  });
  Object.assign(ctx, { Blob, TextEncoder, TextDecoder, crypto: globalThis.crypto });
  plugin.app.vault.getName = () => "Vault";
  plugin.app.vault.read = async (f) => files.find((file) => file.path === f.path)!.body;
  plugin.app.vault.readBinary = async (f) =>
    new TextEncoder().encode(await plugin.app.vault.read(f)).buffer;
  plugin.app.vault.adapter = hostFixture({
    readBinary: async () => new TextEncoder().encode("description").buffer,
  });
  for (const [format, filename] of [
    ["zip", "P.zip"],
    ["json", "P.mp.prompt.json"],
    ["prolly", "P.prolly.json"],
  ] as const) {
    const blob = await plugin.actions.exportPackage("P", format);
    const entries = ctx.importEntries(new Uint8Array(await blob.arrayBuffer()), filename) as Map<
      string,
      Uint8Array
    >;
    assert.equal(
      new TextDecoder().decode(entries.get("A/B.md")),
      format === "zip" ? "![Shared]" : "instruction",
    );
    assert.ok(entries.has(".code-embed-root.md"));
  }
  for (const title of ["../escape", "/absolute", "A/../B", ".code-embed-root"]) {
    const json = JSON.stringify([{ title, text: "example" }]);
    assert.throws(() => ctx.importEntries(new TextEncoder().encode(json), "P.json"));
  }
});

test("current-note YAML selectors work in prose and in a prompt block", async () => {
  const source = [
    "~~~yaml",
    "port: 80",
    "~~~",
    "~~~~md api",
    "~~~yaml",
    "mode: test",
    "~~~",
    "~~~yaml",
    "port: 443",
    "~~~",
    "~~~~",
  ].join("\n");
  const path = "P/Example.md";
  const { plugin } = fixture({ "P/.code-embed-root.md": "", [path]: source });
  for (const [ref, expected] of [
    ["![.port]", "port: 80"],
    ["![.:.port]", "port: 80"],
    ["![\x60api|.port]", "port: 443"],
    ["![.:\x60api|.port]", "port: 443"],
    ["![.:\x60api|..port]", "443"],
  ]) {
    assert.equal(await plugin.expand(ref, path), expected);
    assert.equal(await plugin.expand(ref, path, [], false, ref), expected);
  }
  const { plugin: nested } = fixture({
    "P/.code-embed-root.md": "",
    [path]: source.slice(source.indexOf("~~~~md")),
  });
  assert.equal(await nested.expand("![.port]", path), "port: 443");
});
