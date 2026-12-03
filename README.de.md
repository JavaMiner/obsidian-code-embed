# Prompt Assembly · Anleitung zur Entwicklungsversion

[![Version](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Lizenz](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Test coverage](https://codecov.io/gh/JavaMiner/prompt-assembly/branch/main/graph/badge.svg)](https://codecov.io/gh/JavaMiner/prompt-assembly)
[![Version](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Lizenz](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/JavaMiner/prompt-assembly/badge)](https://scorecard.dev/viewer/?uri=github.com/JavaMiner/prompt-assembly) [![Secret scan](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

## Fragment einbetten

Speichere eine Anweisung in einer Notiz und verwende die ganze Notiz oder einen Ausschnitt in anderen Prompts. Beim Kopieren wird der referenzierte Text eingefügt.

- `![Notiz.md]` — Ganze Notiz
- `![Notiz.md:3-8]` · `![:3-8]` — Zeilen einschließlich beider Grenzen
- `![Notiz.md#Stil]` — Abschnitt `Stil` mit Überschrift
- `![Notiz.md##Stil]` — Inhalt des Abschnitts `Stil` ohne Überschrift
- `![Notiz.md##Kapitel#Stil]` — Inhalt des Unterabschnitts `Stil` in `Kapitel`
- `![Notiz.md<stil>]` — Element `<stil>` einschließlich der XML-Tags `<stil>` und `</stil>`
- `![Notiz.md<<stil>>]` — Inhalt zwischen `<stil>` und `</stil>`
- `![#Stil]` · `![##Stil]` — Lokaler Abschnitt
- `![<stil>]` · `![<<stil>>]` — Lokales Tag

🖍️ **Markieren** — Verweise in dieser Notiz: ①. Zitate dieser Notiz oder ihrer Teile: ②. In einer anderen Paketnotiz zitierte Definition · Markierung: aktuelle Notiz · Import aus einer anderen Paketnotiz.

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

## Dein erster Prompt

Speichere in einem Paket eine Anweisung wie „Fasse dich kurz“ in `Ton.md`. Schreibe <code>![Ton]</code> in einen Markdown-Block einer zweiten Notiz und klicke auf **Kopieren**. Beim Einfügen erscheint die Anweisung. Unter ⚙️ schließt **Gesamten Block kopieren** die Markdown-Markierungen ein. Standardmäßig wird der Inhalt kopiert.

## Vorschau und Kopieren

⧉ kopiert den aufgelösten Text. 👁️ zeigt den Block oder öffnet eine verknüpfte Leseansicht der Notiz. ⚙️ öffnet die Einstellungen der Blocksprache oder der Notiz. Standardmäßig sind Blöcke ohne Sprache, Markdown (`md` / `markdown`), XML, YAML und JSON ausgewählt.

Oben in der Notiz erstellt und öffnet 🔒 eine neue Notiz im selben Ordner. Sie enthält aufgelöste Verweise im Text und in allen Codeblöcken. Eigenschaften und Original bleiben erhalten.

Unter ⚙️ kannst du Formate entfernen oder am Listenende hinzufügen. Die Blockleiste hat standardmäßig 20 % Deckkraft. Über ⚙️ lässt sie sich anpassen. Beim Überfahren des Blocks wird sie vollständig sichtbar. 🗂️ Paket öffnet die Paketbeschreibung in einem Editor-Tab. Die Beschriftung lässt sich ebenfalls ausblenden. Bisherige Marker mit Unterstrich werden weiterhin erkannt.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Bisherige Marker mit Unterstrich werden weiterhin erkannt.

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

### Notizeigenschaften

Schreibe an den Anfang von `Config.md`:

~~~markdown
---
host:
  port: 443
---
~~~

In einer anderen Notiz liefert `![Config.md:.host/port]` den Eintrag `port: 443`. Der Doppelpunkt trennt den Notiznamen vom YAML-Selektor. Auch der senkrechte Strich ist möglich: `![Config.md|.host/port]`. Zwei Punkte in `![Config.md:..host/port]` liefern nur den Wert `443`.

### Ein Fragment auswählen

| Fragment | Mit Bezeichnung | Nur Inhalt |
| --- | --- | --- |
| Benannter Block | <code>![Config`api]</code> | <code>![Config``api]</code> |
| Abschnitt | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| XML-Tag | <code>![Style&lt;tone&gt;]</code> | <code>![Style&lt;&lt;tone&gt;&gt;]</code> |
| Objektfeld | <code>![Config.md{host/port}]</code> | <code>![Config.md{{host/port}}]</code> |
| YAML-Feld | <code>![Config.md:.host/port]</code> | <code>![Config.md:..host/port]</code> |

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

## Ein Paket wiederherstellen oder übertragen

Wähle im Menü des Zielordners **Paket importieren…**. ZIP stellt Quellen, Anhänge und Beschreibung wieder her. JSON aus My Prompt oder Prolly erzeugt Notizen aus dem Prompt-Text. Beim Export aufgelöste Verweise bleiben Text. Der Import erstellt einen eigenen Ordner, etwa `Prompts (2)` bei gleichem Namen.

Öffne zum Exportieren das Menü des Paketstammordners. ZIP speichert eine bearbeitbare Kopie. My Prompt und Prolly speichern die aufgelösten Prompts.

## Datenschutz

Prompt Assembly arbeitet lokal. Das Plugin liest Dateipfade im Vault, um Paketmarker zu finden, und liest Notizen nur, um Verweise aufzulösen. In die Zwischenablage schreibt es nur, wenn du Copy+ ausführst, und liest sie nie. Details: [PRIVACY.md](PRIVACY.md).

Kommerzielle Nutzung ist erlaubt. Wenn du eine bearbeitete Fassung weitergibst, lege die Lizenz bei, behalte den zutreffenden Urheberhinweis auf Jakub Wajda (JavaMiner) aus NOTICE bei und kennzeichne geänderte Dateien.

[Versionen](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
