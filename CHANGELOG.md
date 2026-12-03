# Changelog

## 0.8.1

- Resolve explicit current-note YAML references and find YAML inside named Markdown blocks. Document the equivalent short forms in all seven guides.

## 0.8.0

- Restore source ZIP packages and import My Prompt or Prolly JSON into a new package folder.
- Read a YAML key or value from a named block, including nested fields and explicit selectors for dotted block names.
- Open the package description with the Package button. Optionally copy blocks with their Markdown fences.
- Add worked examples to all seven guides.

## 0.7.0

- Export expanded prompts into Prolly Library folders from the package root context menu.

## 0.6.0

- Export a package as a source ZIP or expanded My Prompt JSON from its root folder's context menu.
- Embed JSON and YAML fields from package files, fenced blocks, or YAML frontmatter. Both selectors support key/value entries and value-only imports.

## 0.5.0

- Code Embed is now Prompt Assembly. Existing installations keep the plugin ID `code-embed` and their settings.
- Resolve note paths from the current folder, its parent, or the package root.
- Embed fenced blocks by name or number, with or without their fences.
- Set named arguments with defaults and pass them explicitly to nested prompts.

## 0.4.1

- Count individual references and citations, including local citations. Highlight the cited text with configurable colors for exports, local references and imports within a package.
- Open the exact broken reference from a warning or the errors panel. Its marker pulses twice and remains visible. Reduced-motion settings suppress the pulse.

## 0.4.0

- Highlight imported blocks and blocks reused by other notes in both editing and reading views.
- Preserve tag contents and markup in quoted prose, and keep the mobile editor focused during background updates and validation.
- Use canonical heading, tag and line selectors, align the block toolbars, and localize the controls and syntax guides in all seven supported languages.
- Show the lock icon alone when a note has no references to freeze.

## 0.3.1

- Align block actions on the right in both reading and editing modes and add optional localized labels.
- Add and remove formats in contextual settings and follow package boundaries without a fixed nesting limit.
- Create localized descriptions in .code-embed-root.md and open them from the folder toolbar. Existing underscore-prefixed markers remain supported.

- Add copy, preview, lock and contextual settings actions to notes and selected fenced blocks.
- Expand canonical references in place within a block or create a dated, versioned note with all references expanded.
- Link sidebar diagnostics to their package and defer new broken-reference warnings while the caret is between the brackets.
- Add Ko-fi to the support links.

## 0.2.9 — Preview and panel visibility

- Scope visibility rules to code previews and collapsible reference sections so the stylesheet can use normal CSS precedence.

## 0.2.8 — Community review fixes

- Use searchable settings on Obsidian 1.13 and later and retain the settings tab on older supported versions.
- Respect the vault trash preference when removing a package marker and keep rendered embeds and their event handlers working in popout windows.
- Check the tagged source against the official Obsidian lint rules before publishing release assets.

## 0.2.7 — TypeScript migration

- Migrate the plugin, development scripts and regression tests to TypeScript.
- Bundle the plugin and all seven interface languages into the standard Obsidian release assets.

## 0.2.6 — Apache 2.0 release

- Publish the plugin from the Apache-2.0 source tree with the existing author attribution.

## 0.2.5 � package lookup and release verification

- Resolve same-note XML embeds and includes across package subfolders.
- Scope explorer row styling to folders with visible actions.
- Verify all three uploaded plugin files before publishing the GitHub release.

## 0.2.4 — folder menus and interface languages

- Support both explorer menu events for a single folder and expose package selection in settings.
- Use the Obsidian language for settings, rename controls, diagnostics and the documentation link.

## 0.2.3 — localized folder actions

- Match the seven guide languages for package controls, confirmation dialogs and shared command labels. Prefer the Obsidian interface language.

## 0.2.2 — folder actions

- Show a labelled root action beside folder names and tint marked folders.
- Reattach actions when the file explorer mounts or rebuilds rows. Add a folder-picker ribbon shortcut.

## 0.2.1 — startup fix

- Include translations in the plugin entry point so it can load directly in Obsidian.
- Exercise command registration during startup from both source and packaged entry points.

## 0.2.0 — release preparation

- Canonical embeds in suggestions and Rename, with legacy input compatibility.
- Touch-accessible XML and Markdown fragment insertion and explicit shortcut expansion.
- Marker-based package lookup, diagnostics, folder actions and nested-root isolation.
- Seven-language guides, a visual test vault and release validation.

## 0.1.0 — initial package

- Add `ce` and `codeembed` automatic structured preview.
- Add English and Polish dictionaries for shared labels and commands.
- Add release packaging, CI, and support configuration template.
