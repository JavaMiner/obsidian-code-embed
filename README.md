# Prompt Assembly · Development version guide

[![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![License](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

**Code Embed is now Prompt Assembly.** If you installed Code Embed from Community plugins, check for updates there as usual. The new name appears when you install a release that includes the rename. The plugin keeps the ID `code-embed`, so your settings and package markers carry over. For manual updates, copy the three [release files](../../releases/latest) into your existing `.obsidian/plugins/code-embed/` folder.

## Your first prompt

In a package, save one instruction such as “Write concisely” in `Ton.md`. In a Markdown block in another note, type <code>![Ton]</code> and choose **Copy**. Paste to see your instruction. Enable **Copy the whole block** in ⚙️ to include the Markdown fences. The default copies the content.

### Restore or transfer a package

Choose **Import package…** from the destination folder’s menu. ZIP restores sources, attachments and the description. My Prompt and Prolly JSON create notes from the prompt text. References expanded during export stay expanded. Import creates a separate folder, such as `Prompts (2)` if the name is taken.

To export, open the package root folder’s menu. Choose ZIP for an editable copy, or My Prompt / Prolly for expanded prompts.

## Package export and structured data

Starting with **0.6.0**, right-click the package root folder (long-press on mobile). Choose **Export as ZIP** or **Export to My Prompt**, then select the filename to save it. ZIP keeps the package marker, original files, attachments and relative paths. My Prompt JSON writes one prompt per Markdown note with its references expanded. Both formats exclude nested packages. A broken reference stops JSON export and identifies the source note. Import the downloaded `.mp.prompt.json` file using **Import → Local file** in [My Prompt](https://greasyfork.org/en/scripts/549921-my-prompt).

Choose **Export to Prolly** from the package root menu. Download the `.prolly.json` file and open **Sync & backup → Backup → Import…** in Prolly. In **Library**, `Prompts/Persona.md` appears under **Prompts** and `Prompts/Work/Persona.md` under **Prompts › Work**. Prolly supports two folder levels, so deeper paths remain in prompt titles. Reimporting from the same vault and path updates the previous Prolly export. Earlier My Prompt imports have separate IDs.

| Reference | Result when the port is 443 |
| --- | --- |
| <code>![{host/port}]</code> | JSON object `{"port":443}` |
| <code>![{{host/port}}]</code> | Value `443` |
| <code>![.host/port]</code> | YAML entry `port: 443` |
| <code>![..host/port]</code> | Value `443` |

Local selectors read matching JSON or YAML fences in source order. YAML also reads frontmatter first. To name a source, use <code>![Config.json{{host/port}}]</code> or <code>![Config.yaml..host/port]</code>. A slash after the dots keeps its path meaning in <code>![../Note]</code>.

### Combining references

A reference selects its source first. A named YAML block can narrow a field lookup to that block. Use the current note, another note by name, or a package path. Doubling a delimiter selects the content alone.

| Fragment | Whole fragment | Content or value |
| --- | --- | --- |
| Block named `pl` | <code>![Variants`pl]</code> | <code>![Variants``pl]</code> |
| XML tag | <code>![Description&lt;tone&gt;]</code> | <code>![Description&lt;&lt;tone&gt;&gt;]</code> |
| JSON field | <code>![Config.json{host/port}]</code> | <code>![Config.json{{host/port}}]</code> |
| Markdown section | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| YAML field | <code>![Config.yaml.host/port]</code> | <code>![Config.yaml..host/port]</code> |

A line range has one form, such as <code>![Report:3-8]</code>. Inside a data selector, a slash descends one level. A leading slash in a filename starts at the package root: <code>![/Data/Config.yaml..host/port]</code>.

**Try it in two notes.** Create `Data.md` in the package folder and paste the following from the first line.

~~~~markdown
---
host:
  port: 443
---

```json
{"host": {"port": 8080}}
```

## Ports
YAML = ![..host/port]
JSON = ![{{host/port}}]
~~~~

In another note enter <code>![Data##Ports]</code> and choose **Copy**. Pasting produces two lines: `YAML = 443` and `JSON = 8080`. The plugin selects the section, then expands references in its content relative to `Data.md`. Tags and blocks can nest references in the same way. Appending a second selector, as in <code>![Data##Ports{{host/port}}]</code>, does not create a pipeline.

## Package paths, fenced blocks and named arguments

Paths start at the current note (./), its parent folder (../), or the package root (/). One backtick includes the fences. Two return only the content. Blocks are numbered from 1.

~~~~text
![./Variants`]
![../Variants``]
![/Variants`[2]]
![/Variants``pl]
~~~~

**Parent → Child**

~~~~text
Start.md    → ![Parent(tone=formal)]
Parent.md   → ![/Child``pl(tone=${tone:direct})]
Child.md
```md pl
${tone:direct}
```
→ formal
~~~~


### A YAML field in the current note

Paste this example into one package note. The first block sets the default port. The Markdown block named `api` contains its own YAML settings.

~~~~~markdown
```yaml
port: 80
```

~~~~md api
```yaml
port: 443
```
~~~~
~~~~~

Type either form beneath the blocks. The optional prefix `.:` means the current note. The vertical bar separates the block name from the field.

| Full form | Short form | Result |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

For a port nested under `host`, use `.host/port`. The selector `.port` looks for a top-level key.

## Define a fragment

Keep a closing instruction shared by several prompts in a note named `Templates`. Edit it once, and the next Copy+ in each prompt will use the updated text.

```xml
<VARIABLE>Give three examples.</VARIABLE>
```

Insert the following block in another note. Select **⧉ Copy+** and paste the result: `Give three examples.`

```ce
![Templates<<VARIABLE>>]
```

Put these equivalent definitions in separate notes or end the section with another heading at the same level.

```markdown
## Instructions
Reply in $1. Tone: ${2:direct}.
```

```xml
<style>Reply in $1. Tone: ${2:direct}.</style>
```

### Variables and inline tags

Tag selectors also expand inside single quotes and inline code. Escape a reference as `\![<<sys:package>>]` to show it literally.

```md
Package `![<<sys:package>>]`, note `![<<sys:note>>]`
```

[Variable reference and expansion rules](SYSTEM-VARIABLES.md)

## Embed a fragment

Omit the source to use the current note. Start a heading selector with `#`, a tag selector with `<`, and a line range with `:`. For example, `![:3-8]` selects lines 3 through 8 of the current note.

- `![Templates]` — Whole note
- `![Templates:3-8]` — Lines, including both endpoints
- `![Templates#Style]` — Section with heading
- `![Templates##Style]` — Section body
- `![Templates##Chapter#Style]` — Subsection body
- `![Templates<style>]` — Element including its tags
- `![Templates<<style>>]` — Element content
- `![#Style]` · `![##Style]` — Local section
- `![<style>]` · `![<<style>>]` — Local tag

🖍️ **Highlight** — References in this note: ①. Citations of this note or its fragments: ②. Definition cited by another note in the package · Marker: current note · Import from another note in the package.

## Pass arguments

Both calls produce the result below. `$1`–`$9` select an argument, `$*` joins all arguments, and `${2:direct}` supplies a default when the second argument is missing or empty. Quote arguments containing commas. Pass arguments explicitly to nested embeds.

```ce
![##Instructions(English)]
![<<style>>(English)]
```

```text
Reply in English. Tone: direct.
```

`![Shared##Tone($1)]`

## Preview and copy

⧉ copies the expanded text. 👁️ previews the block or opens a linked reading pane for the note. ⚙️ opens settings for the current language or note. Unlabelled, Markdown, XML and CE blocks are selected by default.

At the top of a note, 🔒 creates and opens a sibling note with references expanded in prose and all fenced blocks. Properties and escaped examples are preserved. The original stays editable.

Use ⚙️ to remove a format or add one at the bottom of the list. The block toolbar is 20% opaque at rest. Adjust it with ⚙️. Hovering over the block shows it at full opacity. 🗂️ Package opens the package description in an editor tab. The Labels setting also controls the Package button. Existing underscore-prefixed markers are still recognized.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Existing underscore-prefixed markers are still recognized.

## Limit lookup to a package

Open the folder context menu with a right-click or long press, or choose a folder from the command palette. Confirm the marker path when removing a root. A marked folder always shows its color and **🗂️ Package**. Enable **Show actions on all folders** to show **+ Root** on unmarked folders as well. The setting is off by default.

Prompt Assembly uses the Obsidian interface language. Its settings show the installed version, a link to the English guide, and **Choose package folder**. To mark a folder manually, create a note named `.code-embed-root` inside it (filename `.code-embed-root.md`).

```text
Prompts/
  .code-embed-root.md
  Start.md
  Shared/
    Style.md
```

`Prompts/Start.md` → `![Shared/Style##Tone]`

The nearest marker bounds the entire expansion. Short names must be unique. If a name is ambiguous, choose a path from the error message. Paths with a slash start at the package root. Nested packages are separate. Move the folder with its marker to preserve references.

## Install

Download `main.js`, `manifest.json` and `styles.css` from the [latest release](../../releases/latest) and copy them to `.obsidian/plugins/code-embed/` inside your vault. Then enable **Prompt Assembly** under Settings → Community plugins. The same three files work on Windows, macOS, Linux, iOS and Android; the plugin is not limited to the desktop. On mobile, copy the folder with your sync service or the Files app.

Release files from version 0.3.5 onward carry GitHub build attestations. To verify them, run:

```sh
gh attestation verify main.js -R JavaMiner/prompt-assembly
```

To build from source:

```sh
npm ci
npm run build
npm test
```

Then copy `dist/{main.js,manifest.json,styles.css}` to the same folder.

## Privacy

Prompt Assembly works locally. It reads vault file paths to find package markers and reads notes only to resolve references. It writes to the clipboard only when you run Copy+ and never reads it. Details: [PRIVACY.md](PRIVACY.md).

[Support](https://github.com/JavaMiner/prompt-assembly/issues/new) · [Releases](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
