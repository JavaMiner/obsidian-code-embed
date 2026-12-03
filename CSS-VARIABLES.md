# CSS variables

Prompt Assembly styles itself in `styles.css`. The variables below can be overridden in a CSS snippet (`body { --ce-indent: 2em; }`) or, for the values marked "settings", in **Settings → Prompt Assembly → Advanced appearance**. Custom values in settings take precedence over snippets. Reset restores the stylesheet defaults.

## Set from the settings

| Variable | Meaning | Default |
|---|---|---|
| `--ce-block-opacity` | Opacity of the block toolbar at rest | `.2` |
| `--ce-panel-max` | Maximum height of the scrollable sidebar sections | `55vh` |
| `--ce-package-color` | Colour of the package folder marker | `#498b78` |
| `--ce-widget-border`, `--ce-widget-bg` | Border and background of an expanded reference in the editor | theme |
| `--ce-err-border`, `--ce-err-bg`, `--ce-err-text` | Border, background and text of errors | `--text-error` for the text |
| `--ce-tag`, `--ce-import` | Colours of tags and imports in the View tree | theme |
| `--ce-chip` | Colour of the line markers (such as L12) in the sidebars | theme |

## Advanced appearance

Enable advanced appearance to adjust these values. The three toolbar spacing fields accept 0–120 px, including zero for flush alignment. Reset restores 4 px for each. The mobile block offset is added before layout, with a minimum top spacing of zero.

| Variable | Meaning | Default |
|---|---|---|
| `--ce-block-top` | Space above the code block toolbar in editing and reading views | `4px` |
| `--ce-block-content-gap` | Space between the toolbar and the first code line | `4px` |
| `--ce-note-top` | Space above the note toolbar | `4px` |
| `--ce-mobile-block-top` | Additional top offset for code block toolbars on phones | `0px` |
| `--ce-gutter` | Gap between the toolbar and Obsidian's copy button | `max(44px, 3em)` |
| `--ce-action-font` | Font size of the toolbar buttons | `--font-ui-smaller` |
| `--ce-action-gap` | Gap between toolbar buttons | `.3em` (block), `.35em` (note) |
| `--ce-indent` | Indent of nested fragments | `1em` |
| `--ce-touch` | Minimum touch target of the folder action on phones | `44px` |
| `--ce-mobile-gap` | Gap between buttons on phones | `--size-2-2` |
| `--ce-mobile-top` | Extra top offset of the note actions on phones, added to the safe area and the header | `0px` |

## Mobile toolbar offsets

Use `--ce-mobile-top` to move the note toolbar and `--ce-mobile-block-top` to move the code block toolbar in editing and reading views. Both settings accept offsets from −64 to +64 px. For example, enter `-16` to move a toolbar up by 16 px or `+16` to move it down. Enter 0 to restore the default position. Press Enter or tap outside the field to apply the change.

### Mobile toolbar buttons

| Variable | Meaning | Settings range |
|---|---|---|
| `--ce-mobile-button-height` | Minimum button height | 1–64 px |
| `--ce-mobile-button-padding-x` | Horizontal padding inside each button | 1–24 px |
| `--ce-mobile-note-bottom` | Space below the note toolbar | 1–48 px |

Enter 0 in any of these fields to restore its default.
