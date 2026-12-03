# Prompt Assembly · Anleitung zur Entwicklungsversion

[![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Version](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Lizenz](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

**Code Embed heißt jetzt Prompt Assembly.** Bei einer Installation über die Community-Erweiterungen kannst du dort wie gewohnt nach Updates suchen. Der neue Name erscheint mit dem Update, das die Umbenennung enthält. Die ID `code-embed`, deine Einstellungen und Paketmarkierungen bleiben erhalten. Kopiere bei manuellen Updates die drei [Release-Dateien](../../releases/latest) in den vorhandenen Ordner `.obsidian/plugins/code-embed/`.

## Dein erster Prompt

Speichere in einem Paket eine Anweisung wie „Fasse dich kurz“ in `Ton.md`. Schreibe <code>![Ton]</code> in einen Markdown-Block einer zweiten Notiz und klicke auf **Kopieren**. Beim Einfügen erscheint die Anweisung. Unter ⚙️ schließt **Gesamten Block kopieren** die Markdown-Markierungen ein. Standardmäßig wird der Inhalt kopiert.

### Ein Paket wiederherstellen oder übertragen

Wähle im Menü des Zielordners **Paket importieren…**. ZIP stellt Quellen, Anhänge und Beschreibung wieder her. JSON aus My Prompt oder Prolly erzeugt Notizen aus dem Prompt-Text. Beim Export aufgelöste Verweise bleiben Text. Der Import erstellt einen eigenen Ordner, etwa `Prompts (2)` bei gleichem Namen.

Öffne zum Exportieren das Menü des Paketstammordners. ZIP speichert eine bearbeitbare Kopie. My Prompt und Prolly speichern die aufgelösten Prompts.

### Ein Fragment auswählen

| Fragment | Mit Bezeichnung | Nur Inhalt |
| --- | --- | --- |
| Benannter Block | <code>![Config`api]</code> | <code>![Config``api]</code> |
| Abschnitt | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| XML-Tag | <code>![Style&lt;tone&gt;]</code> | <code>![Style&lt;&lt;tone&gt;&gt;]</code> |
| Objektfeld | <code>![Config.json{host/port}]</code> | <code>![Config.json{{host/port}}]</code> |
| YAML-Feld | <code>![Config.yaml.host/port]</code> | <code>![Config.yaml..host/port]</code> |

## Paketpfade, Codeblöcke und benannte Argumente

Pfade beginnen beim Ordner der aktuellen Notiz (./), beim übergeordneten Ordner (../) oder an der Paketwurzel (/). Ein Backtick schließt die Begrenzungen ein, zwei liefern nur den Inhalt. Die Zählung beginnt bei 1.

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


### Ein YAML-Feld in der aktuellen Notiz

Füge das Beispiel in eine Paketnotiz ein. Der erste Block legt den Standardport fest. Der Markdown-Block `api` enthält eigene YAML-Einstellungen.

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

Schreibe eine der beiden Formen unter die Blöcke. Das optionale Präfix `.:` bezeichnet die aktuelle Notiz. Der senkrechte Strich trennt Blockname und Feld.

| Langform | Kurzform | Ergebnis |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

Für einen Port unter `host` verwende `.host/port`. Der Selektor `.port` sucht auf der obersten Ebene.

## Fragment definieren

Speichere die gemeinsame Schlussanweisung mehrerer Prompts in einer Notiz namens `Vorlagen`. Wenn du sie änderst, übernimmt Copy+ beim nächsten Kopieren den neuen Text.

```xml
<VARIABLE>Nenne drei Beispiele.</VARIABLE>
```

Füge den folgenden Block in eine andere Notiz ein. Wähle **⧉ Copy+** und füge das Ergebnis ein: `Nenne drei Beispiele.`

```ce
![Vorlagen<<VARIABLE>>]
```

Lege diese gleichwertigen Definitionen in getrennten Notizen an oder schließe den Abschnitt mit einer weiteren Überschrift derselben Ebene ab.

```markdown
## Anweisungen
Antworte auf $1. Ton: ${2:sachlich}.
```

```xml
<stil>Antworte auf $1. Ton: ${2:sachlich}.</stil>
```

### Variablen und Inline-Tags

Tag-Selektoren funktionieren auch in einfachen Anführungszeichen und Inline-Code. Mit `\![<<sys:package>>]` bleibt der Ausdruck wörtlich erhalten.

```md
Paket `![<<sys:package>>]`, Notiz `![<<sys:note>>]`
```

[Variablen und Auswertungsregeln](SYSTEM-VARIABLES.md)

## Fragment einbetten

Ein Doppelpunkt leitet ausschließlich einen Zeilenbereich ein. `![:3-8]` bezeichnet die Zeilen 3–8 der aktuellen Notiz.

- `![Vorlagen]` — Ganze Notiz
- `![Vorlagen:3-8]` — Zeilen einschließlich beider Grenzen
- `![Vorlagen#Stil]` — Abschnitt mit Überschrift
- `![Vorlagen##Stil]` — Abschnittsinhalt
- `![Vorlagen##Kapitel#Stil]` — Inhalt des Unterabschnitts
- `![Vorlagen<stil>]` — Element mit seinen Tags
- `![Vorlagen<<stil>>]` — Inhalt des Elements
- `![#Stil]` · `![##Stil]` — Lokaler Abschnitt
- `![<stil>]` · `![<<stil>>]` — Lokales Tag

🖍️ **Markieren** — Verweise in dieser Notiz: ①. Zitate dieser Notiz oder ihrer Teile: ②. In einer anderen Paketnotiz zitierte Definition · Markierung: aktuelle Notiz · Import aus einer anderen Paketnotiz.

## Argumente übergeben

Beide Aufrufe liefern das folgende Ergebnis. `$1`–`$9` wählen ein Argument aus, `$*` verbindet alle Argumente und `${2:sachlich}` liefert einen Standardwert, wenn das zweite Argument fehlt oder leer ist. Setze Argumente mit Kommas in Anführungszeichen. Übergib Argumente ausdrücklich an verschachtelte Einbettungen.

```ce
![##Anweisungen(Deutsch)]
![<<stil>>(Deutsch)]
```

```text
Antworte auf Deutsch. Ton: sachlich.
```

`![Gemeinsam##Ton($1)]`

## Vorschau und Kopieren

⧉ kopiert den aufgelösten Text. 👁️ zeigt den Block oder öffnet eine verknüpfte Leseansicht der Notiz. ⚙️ öffnet die Einstellungen der Blocksprache oder der Notiz. Standardmäßig sind Blöcke ohne Sprache, Markdown, XML und CE ausgewählt.

Oben in der Notiz erstellt und öffnet 🔒 eine neue Notiz im selben Ordner. Sie enthält aufgelöste Verweise im Text und in allen Codeblöcken. Eigenschaften und Original bleiben erhalten.

Unter ⚙️ kannst du Formate entfernen oder am Listenende hinzufügen. Die Blockleiste hat standardmäßig 20 % Deckkraft. Über ⚙️ lässt sie sich anpassen. Beim Überfahren des Blocks wird sie vollständig sichtbar. 🗂️ Paket öffnet die Paketbeschreibung in einem Editor-Tab. Die Beschriftung lässt sich ebenfalls ausblenden. Bisherige Marker mit Unterstrich werden weiterhin erkannt.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Bisherige Marker mit Unterstrich werden weiterhin erkannt.

## Suche auf ein Paket begrenzen

Öffne das Ordnermenü per Rechtsklick oder langem Drücken oder wähle einen Ordner über die Befehlspalette. Bestätige beim Entfernen den Pfad der Markierung. Jeder markierte Ordner zeigt seine Farbe und **🗂️ Paket**. Aktiviere **Aktionen bei allen Ordnern anzeigen**, um bei unmarkierten Ordnern auch **+ Wurzel** anzuzeigen. Die Option ist standardmäßig deaktiviert.

Prompt Assembly verwendet die Oberflächensprache von Obsidian. Die Einstellungen zeigen die installierte Version, einen Link zur deutschen Anleitung und **Paketordner auswählen**. Lege zum manuellen Markieren im Ordner eine Notiz namens `.code-embed-root` an (Dateiname `.code-embed-root.md`).

```text
Prompts/
  .code-embed-root.md
  Start.md
  Gemeinsam/
    Stil.md
```

`Prompts/Start.md` → `![Gemeinsam/Stil##Ton]`

Die nächstgelegene Markierungsdatei begrenzt die gesamte Auflösung. Kurznamen müssen eindeutig sein. Wähle bei Mehrdeutigkeit einen Pfad aus der Fehlermeldung. Pfade mit Schrägstrich beginnen an der Paketwurzel. Verschachtelte Pakete sind eigenständig. Verschiebe den Ordner zusammen mit seiner Markierung, damit Verweise erhalten bleiben.

## Installation

Lade `main.js`, `manifest.json` und `styles.css` aus dem [neuesten Release](../../releases/latest) herunter und kopiere sie nach `.obsidian/plugins/code-embed/` in deinem Vault. Aktiviere danach **Prompt Assembly** unter Einstellungen → Community-Plugins. Dieselben drei Dateien funktionieren unter Windows, macOS, Linux, iOS und Android; das Plugin ist nicht auf den Desktop beschränkt. Kopiere den Ordner auf dem Smartphone über deinen Synchronisierungsdienst oder die Dateien-App.

Release-Dateien ab Version 0.3.5 tragen GitHub-Build-Attestierungen. Zur Prüfung:

```sh
gh attestation verify main.js -R JavaMiner/prompt-assembly
```

Aus dem Quellcode bauen:

```sh
npm ci
npm run build
npm test
```

Kopiere anschließend `dist/{main.js,manifest.json,styles.css}` in denselben Ordner.

## Datenschutz

Prompt Assembly arbeitet lokal. Das Plugin liest Dateipfade im Vault, um Paketmarker zu finden, und liest Notizen nur, um Verweise aufzulösen. In die Zwischenablage schreibt es nur, wenn du Copy+ ausführst, und liest sie nie. Details: [PRIVACY.md](PRIVACY.md).

Kommerzielle Nutzung ist erlaubt. Wenn du eine bearbeitete Fassung weitergibst, lege die Lizenz bei, behalte den zutreffenden Urheberhinweis auf Jakub Wajda (JavaMiner) aus NOTICE bei und kennzeichne geänderte Dateien.

[Versionen](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
