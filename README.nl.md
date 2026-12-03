# Prompt Assembly · Handleiding voor de ontwikkelversie

[![Versie](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licentie](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Test coverage](https://codecov.io/gh/JavaMiner/prompt-assembly/branch/main/graph/badge.svg)](https://codecov.io/gh/JavaMiner/prompt-assembly)
[![Versie](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licentie](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/JavaMiner/prompt-assembly/badge)](https://scorecard.dev/viewer/?uri=github.com/JavaMiner/prompt-assembly) [![Secret scan](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

## Het fragment invoegen

Bewaar een instructie in één notitie en gebruik de hele notitie of een fragment in andere prompts. Bij het kopiëren wordt de tekst uit de bron ingevoegd.

- `![Notitie.md]` — Hele notitie
- `![Notitie.md:3-8]` · `![:3-8]` — Regels inclusief beide grenzen
- `![Notitie.md#Stijl]` — Sectie `Stijl` met kop
- `![Notitie.md##Stijl]` — Inhoud van sectie `Stijl` zonder kop
- `![Notitie.md##Hoofdstuk#Stijl]` — Inhoud van subsectie `Stijl` onder `Hoofdstuk`
- `![Notitie.md<stijl>]` — Element `<stijl>` inclusief de XML-tags `<stijl>` en `</stijl>`
- `![Notitie.md<<stijl>>]` — Inhoud tussen `<stijl>` en `</stijl>`
- `![#Stijl]` · `![##Stijl]` — Lokale sectie
- `![<stijl>]` · `![<<stijl>>]` — Lokale tag

🖍️ **Markeren** — Verwijzingen in deze notitie: ①. Citaten uit deze notitie: ②. Definitie aangehaald in een andere pakketnotitie · Markering: huidige notitie · Import uit een andere pakketnotitie.

## Een fragment definiëren

Bewaar de gedeelde slotinstructie van meerdere prompts in een notitie met de naam `Sjablonen`. Wijzig je de instructie, dan gebruikt elke prompt bij de volgende kopie de nieuwe tekst.

```xml
<VARIABELE>Geef drie voorbeelden.</VARIABELE>
```

Plaats het volgende blok in een andere notitie. Kies **⧉ Copy+** en plak de tekst: `Geef drie voorbeelden.`

```ce
![Sjablonen<<VARIABELE>>]
```

Zet deze gelijkwaardige definities in aparte notities of sluit de sectie af met een volgende kop van hetzelfde niveau.

```markdown
## Instructies
Antwoord in het $1. Toon: ${2:direct}.
```

```xml
<stijl>Antwoord in het $1. Toon: ${2:direct}.</stijl>
```

### Variabelen en inline-tags

Tagselectoren werken ook tussen enkele aanhalingstekens en in inline-code. Met `\![<<sys:package>>]` blijft de tekst letterlijk staan.

```md
Pakket `![<<sys:package>>]`, notitie `![<<sys:note>>]`
```

[Variabelen en expansieregels](SYSTEM-VARIABLES.md)

## Je eerste prompt

Sla in een pakket één instructie op in `Ton.md`, bijvoorbeeld ‘Schrijf bondig’. Typ <code>![Ton]</code> in een Markdown-blok in een andere notitie en kies **Kopiëren**. Plak de tekst om de instructie te zien. Met **Het hele blok kopiëren** onder ⚙️ neem je de Markdown-markeringen mee. Standaard kopieer je de inhoud.

## Bekijken en kopiëren

⧉ kopieert de uitgewerkte tekst. 👁️ toont het blok of opent een gekoppeld leesvenster voor de notitie. ⚙️ opent de instellingen voor de bloktaal of de notitie. Standaard zijn blokken zonder taal, Markdown (`md` / `markdown`), XML, YAML en JSON geselecteerd.

Bovenaan de notitie maakt en opent 🔒 een kopie in dezelfde map met uitgewerkte verwijzingen in de tekst en alle blokken. Eigenschappen en de oorspronkelijke notitie blijven behouden.

In ⚙️ kun je een formaat verwijderen of onderaan toevoegen. De blokwerkbalk is standaard 20% dekkend. Pas dit aan via ⚙️. Binnen het blok wordt de balk volledig zichtbaar onder de aanwijzer. 🗂️ Pakket opent de pakketbeschrijving in een editortabblad. Ook dit label kan worden verborgen. Bestaande markeringen met een onderstrepingsteken blijven werken.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Bestaande markeringen met een onderstrepingsteken blijven werken.

## Argumenten doorgeven

Beide aanroepen geven het onderstaande resultaat. `$1`–`$9` kiezen een waarde, `$*` voegt alle waarden samen en `${2:direct}` vervangt een ontbrekende of lege waarde. Zet argumenten met komma’s tussen aanhalingstekens. Geef waarden expliciet door aan geneste insluitingen.

```ce
![##Instructies(Nederlands)]
![<<stijl>>(Nederlands)]
```

```text
Antwoord in het Nederlands. Toon: direct.
```

`![Gedeeld##Toon($1)]`

## Pakketpaden, codeblokken en benoemde argumenten

Paden beginnen in de map van de notitie (./), de bovenliggende map (../) of de hoofdmap van het pakket (/). Eén backtick neemt de begrenzing mee, twee geven alleen de inhoud. De nummering begint bij 1.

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


### Een YAML-veld in de huidige notitie

Plak dit voorbeeld in een pakketnotitie. Het eerste blok bepaalt de standaardpoort. Het Markdown-blok met de naam `api` bevat eigen YAML-instellingen.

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

Typ een van beide vormen onder de blokken. Het optionele voorvoegsel `.:` verwijst naar de huidige notitie. De verticale streep scheidt de bloknaam van het veld.

| Volledige vorm | Korte vorm | Resultaat |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

Gebruik `.host/port` voor een poort onder `host`. De selector `.port` zoekt een sleutel op het hoogste niveau.

### Notitie-eigenschappen

Schrijf bovenaan in `Config.md`:

~~~markdown
---
host:
  port: 443
---
~~~

In een andere notitie geeft `![Config.md:.host/port]` het veld `port: 443`. De dubbele punt scheidt de notitienaam van de YAML-selector. Een verticale streep werkt ook: `![Config.md|.host/port]`. De twee punten in `![Config.md:..host/port]` geven alleen de waarde `443`.

### Een fragment kiezen

| Fragment | Met aanduiding | Alleen inhoud |
| --- | --- | --- |
| Benoemd blok | <code>![Config`api]</code> | <code>![Config``api]</code> |
| Sectie | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| XML-tag | <code>![Style&lt;tone&gt;]</code> | <code>![Style&lt;&lt;tone&gt;&gt;]</code> |
| Objectveld | <code>![Config.md{host/port}]</code> | <code>![Config.md{{host/port}}]</code> |
| YAML-veld | <code>![Config.md:.host/port]</code> | <code>![Config.md:..host/port]</code> |

## Zoeken binnen een pakket

Open het mapmenu met een rechtermuisklik of door de map ingedrukt te houden. Je kunt ook een map kiezen via het opdrachtenpalet. Bevestig het pad van de markering voordat je die verwijdert. Elke gemarkeerde map toont haar kleur en **🗂️ Pakket**. De standaard uitgeschakelde optie toont **+ Hoofdmap** bij de overige mappen.

**Acties bij alle mappen tonen** — Toont ‘+ Hoofdmap’ bij ongemarkeerde mappen en ‘🗂️ Pakket’ bij elke hoofdmap van een pakket.

Prompt Assembly volgt de interfacetaal van Obsidian. In de instellingen staan de geïnstalleerde versie, een link naar de Nederlandse handleiding en **Pakketmap kiezen**. Maak voor handmatige markering in de map de notitie `.code-embed-root` (bestandsnaam `.code-embed-root.md`).

```text
Prompts/
  .code-embed-root.md
  Begin.md
  Gedeeld/
    Stijl.md
```

`Prompts/Begin.md` → `![Gedeeld/Stijl##Toon]`

De dichtstbijzijnde markering begrenst de volledige uitwerking. Een korte naam moet uniek zijn. Kies bij dubbele namen een pad uit de foutmelding. Paden met een schuine streep beginnen bij de hoofdmap van het pakket. Geneste pakketten staan op zichzelf. Verplaats de map samen met de markering om verwijzingen te behouden.

## Een pakket herstellen of overzetten

Kies **Pakket importeren…** in het menu van de doelmap. ZIP herstelt bronbestanden, bijlagen en de beschrijving. JSON van My Prompt en Prolly maakt notities van de prompttekst. Verwijzingen die bij de export zijn uitgewerkt blijven tekst. De import maakt een aparte map, bijvoorbeeld `Prompts (2)` als de naam al bestaat.

Open voor de export het menu van de hoofdmap van het pakket. ZIP bewaart een bewerkbare kopie. My Prompt en Prolly bewaren de uitgewerkte prompts.

## Privacy

Prompt Assembly werkt lokaal. De plug-in leest bestandspaden in de vault om pakketmarkeringen te vinden en leest notities alleen om verwijzingen uit te werken. Het schrijft alleen naar het klembord wanneer je Copy+ uitvoert en leest het nooit. Details: [PRIVACY.md](PRIVACY.md).

Commercieel gebruik is toegestaan. Als je een aangepaste versie verspreidt, voeg dan de licentie toe, behoud de naamsvermelding van Jakub Wajda (JavaMiner) uit NOTICE voor de overgenomen code en markeer gewijzigde bestanden.

[Versies](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
