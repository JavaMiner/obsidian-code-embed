# CSS variables

Prompt Blueprint styles itself in `styles.css`. The variables below can be overridden in a CSS snippet (`body { --ce-indent: 2em; }`) or, for the values marked "settings", in **Settings → Prompt Blueprint → Advanced appearance**. Custom values in settings take precedence over snippets. Reset restores the stylesheet defaults.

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

# Zmienne CSS (po polsku)

Prompt Blueprint stylizuje się w `styles.css`. Poniższe zmienne można nadpisać w snippecie CSS (`body { --ce-indent: 2em; }`) albo, dla wartości oznaczonych jako ustawienia, w **Ustawienia → Prompt Blueprint → Zaawansowany wygląd**. Wartość z ustawień ma pierwszeństwo przed snippetem. Przycisk Przywróć przywraca wartości domyślne arkusza.

## Ustawiane z ustawień

| Zmienna | Znaczenie | Domyślnie |
|---|---|---|
| `--ce-block-opacity` | Przezroczystość paska bloku w spoczynku | `.2` |
| `--ce-panel-max` | Maksymalna wysokość przewijanych sekcji w panelach bocznych | `55vh` |
| `--ce-package-color` | Kolor oznaczenia katalogu pakietu | `#498b78` |
| `--ce-widget-border`, `--ce-widget-bg` | Ramka i tło rozwiniętego odwołania w edytorze | z motywu |
| `--ce-err-border`, `--ce-err-bg`, `--ce-err-text` | Ramka, tło i tekst błędów | tekst: `--text-error` |
| `--ce-tag`, `--ce-import` | Kolory tagów i importów w drzewie View | z motywu |
| `--ce-chip` | Kolor znaczników linii (np. L12) w panelach bocznych | z motywu |

## Zaawansowany wygląd

Odstępy nad paskiem bloku, pod nim i nad paskiem notatki można ustawić w zakresie 0–120 px. Domyślnie wynoszą 4 px.

| Zmienna | Znaczenie | Domyślnie |
|---|---|---|
| `--ce-block-top` | Odstęp nad paskiem bloku podczas edycji i odczytu | `4px` |
| `--ce-block-content-gap` | Odstęp między paskiem a pierwszym wierszem kodu | `4px` |
| `--ce-note-top` | Odstęp nad paskiem notatki | `4px` |
| `--ce-mobile-block-top` | Dodatkowe przesunięcie paska bloku na telefonie | `0px` |
| `--ce-gutter` | Odstęp paska od przycisku kopiowania Obsidiana | `max(44px, 3em)` |
| `--ce-action-font` | Rozmiar czcionki przycisków paska | `--font-ui-smaller` |
| `--ce-action-gap` | Odstęp między przyciskami paska | `.3em` (blok), `.35em` (notatka) |
| `--ce-indent` | Wcięcie zagnieżdżonych fragmentów | `1em` |
| `--ce-touch` | Minimalny cel dotyku przycisku akcji przy folderze na telefonie | `44px` |
| `--ce-mobile-gap` | Odstęp między przyciskami na telefonie | `--size-2-2` |
| `--ce-mobile-top` | Dodatkowe odsunięcie od góry paska akcji notatki na telefonie, ponad bezpieczny obszar i nagłówek | `0px` |

## Pionowe przesunięcie pasków na urządzeniach mobilnych / Mobile toolbar offsets

`--ce-mobile-top` — górny pasek notatki / note toolbar. `--ce-mobile-block-top` — pasek bloku kodu w edytorze i widoku czytania / code-block toolbar in editor and reading view. Zakres / range: −64…64 px; −16 przesuwa w górę / moves up, +16 w dół / moves down, 0 przywraca domyślne położenie / restores default.

W ustawieniach wpisz `-16` lub `+16` i naciśnij Enter albo stuknij poza polem. / In settings, type `-16` or `+16` and press Enter or tap outside the field.

### Przyciski mobilne / Mobile toolbar buttons

- `--ce-mobile-button-height`: minimalna wysokość / minimum height (1–64 px).
- `--ce-mobile-button-padding-x`: odstęp wewnętrzny po bokach / inline padding (1–24 px).
- `--ce-mobile-note-bottom`: odstęp pod paskiem notatki / space below the note toolbar (1–48 px).

W polach wpisz 0, aby przywrócić domyślną wartość. / Enter 0 in the fields to restore the default.
