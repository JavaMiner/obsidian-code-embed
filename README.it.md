# Prompt Assembly · Guida alla versione di sviluppo

[![Versione](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licenza](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Test coverage](https://codecov.io/gh/JavaMiner/prompt-assembly/branch/main/graph/badge.svg)](https://codecov.io/gh/JavaMiner/prompt-assembly)
[![Versione](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licenza](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/JavaMiner/prompt-assembly/badge)](https://scorecard.dev/viewer/?uri=github.com/JavaMiner/prompt-assembly) [![Secret scan](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

## Incorporare il frammento

Salva un’istruzione in una nota e riutilizza la nota intera o un frammento in altri prompt. Quando copi il prompt viene inserito il testo richiamato.

- `![Nota.md]` — Nota intera
- `![Nota.md:3-8]` · `![:3-8]` — Righe, estremi inclusi
- `![Nota.md#Stile]` — Sezione `Stile` con il titolo
- `![Nota.md##Stile]` — Contenuto della sezione `Stile` senza il titolo
- `![Nota.md##Capitolo#Stile]` — Contenuto della sottosezione `Stile` in `Capitolo`
- `![Nota.md<stile>]` — Elemento `<stile>` con i tag XML `<stile>` ed `</stile>`
- `![Nota.md<<stile>>]` — Contenuto tra `<stile>` ed `</stile>`
- `![#Stile]` · `![##Stile]` — Sezione locale
- `![<stile>]` · `![<<stile>>]` — Tag locale

🖍️ **Evidenzia** — Riferimenti nella nota: ①. Citazioni della nota o dei suoi frammenti: ②. Definizione citata da un’altra nota del pacchetto · Evidenziatore: nota corrente · Importazione da un’altra nota del pacchetto.

## Definire un frammento

Salva l’istruzione finale comune a più prompt in una nota chiamata `Modelli`. Se la modifichi, la prossima copia di ciascun prompt includerà la modifica.

```xml
<VARIABILE>Fornisci tre esempi.</VARIABILE>
```

Inserisci il blocco seguente in un’altra nota. Premi **⧉ Copy+** e incolla il risultato: `Fornisci tre esempi.`

```ce
![Modelli<<VARIABILE>>]
```

Inserisci queste definizioni equivalenti in note separate oppure termina la sezione con un’altra intestazione dello stesso livello.

```markdown
## Istruzioni
Rispondi in $1. Tono: ${2:diretto}.
```

```xml
<stile>Rispondi in $1. Tono: ${2:diretto}.</stile>
```

### Variabili e tag in linea

I selettori di tag funzionano anche tra apici e nel codice in linea. Usa `\![<<sys:package>>]` per mantenere il testo letterale.

```md
Pacchetto `![<<sys:package>>]`, nota `![<<sys:note>>]`
```

[Variabili e regole di espansione](SYSTEM-VARIABLES.md)

## Il tuo primo prompt

In un pacchetto salva in `Ton.md` una frase come «Scrivi in modo conciso». In un blocco Markdown di un’altra nota digita <code>![Ton]</code> e scegli **Copia**. Incolla per vedere la frase. In ⚙️, **Copia l’intero blocco** include i delimitatori Markdown. Per impostazione predefinita viene copiato il contenuto.

## Visualizzare e copiare

⧉ copia il testo espanso. 👁️ mostra il blocco o apre un pannello di lettura collegato alla nota. ⚙️ apre le impostazioni del linguaggio o della nota. Per impostazione predefinita sono selezionati i blocchi senza linguaggio, Markdown (`md` / `markdown`), XML, YAML e JSON.

In cima alla nota, 🔒 crea e apre una copia nella stessa cartella con i riferimenti espansi nel testo e in tutti i blocchi. Conserva le proprietà e la nota originale.

In ⚙️ puoi eliminare un formato o aggiungerne uno in fondo alla lista. La barra del blocco ha un’opacità iniziale del 20 %, regolabile da ⚙️. Diventa opaca al passaggio del puntatore sul blocco. 🗂️ Pacchetto apre la descrizione del pacchetto in una scheda dell’editor. Anche questa etichetta può essere nascosta. I marcatori precedenti con trattino basso restano validi.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` I marcatori precedenti con trattino basso restano validi.

## Passare gli argomenti

Entrambe le chiamate producono il risultato seguente. `$1`–`$9` selezionano un valore, `$*` unisce tutti i valori e `${2:diretto}` sostituisce un valore mancante o vuoto. Racchiudi tra virgolette gli argomenti che contengono virgole. Passa esplicitamente i valori alle incorporazioni annidate.

```ce
![##Istruzioni(italiano)]
![<<stile>>(italiano)]
```

```text
Rispondi in italiano. Tono: diretto.
```

`![Condivisi##Tono($1)]`

## Percorsi del pacchetto, blocchi e argomenti con nome

I percorsi partono dalla cartella della nota (./), dalla cartella superiore (../) o dalla radice del pacchetto (/). Un accento grave include i delimitatori, due restituiscono solo il contenuto. La numerazione parte da 1.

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


### Un campo YAML nella nota corrente

Incolla questo esempio in una nota del pacchetto. Il primo blocco imposta la porta predefinita. Il blocco Markdown chiamato `api` contiene le proprie impostazioni YAML.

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

Scrivi una delle due forme sotto i blocchi. Il prefisso facoltativo `.:` indica la nota corrente. La barra verticale separa il nome del blocco dal campo.

| Forma completa | Forma breve | Risultato |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

Per una porta sotto `host` usa `.host/port`. Il selettore `.port` cerca una chiave al primo livello.

### Proprietà della nota

All’inizio di `Config.md` scrivi:

~~~markdown
---
host:
  port: 443
---
~~~

In un’altra nota, `![Config.md:.host/port]` restituisce `port: 443`. I due punti separano il nome della nota dal selettore YAML. Puoi usare anche la barra verticale: `![Config.md|.host/port]`. I due punti consecutivi in `![Config.md:..host/port]` selezionano solo il valore `443`.

### Scegliere un frammento

| Frammento | Con etichetta | Solo contenuto |
| --- | --- | --- |
| Blocco con nome | <code>![Config`api]</code> | <code>![Config``api]</code> |
| Sezione | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| Tag XML | <code>![Style&lt;tone&gt;]</code> | <code>![Style&lt;&lt;tone&gt;&gt;]</code> |
| Campo di un oggetto | <code>![Config.md{host/port}]</code> | <code>![Config.md{{host/port}}]</code> |
| Campo YAML | <code>![Config.md:.host/port]</code> | <code>![Config.md:..host/port]</code> |

## Limitare la ricerca a un pacchetto

Apri il menu della cartella con un clic destro o una pressione prolungata, oppure scegli una cartella dalla tavolozza dei comandi. Conferma il percorso del marcatore prima di rimuoverlo. Ogni cartella contrassegnata mostra il suo colore e **🗂️ Pacchetto**. L’opzione, disattivata per impostazione predefinita, mostra **+ Radice** sulle altre cartelle.

**Mostra le azioni su tutte le cartelle** — Mostra «+ Radice» sulle cartelle senza marcatore e «🗂️ Pacchetto» su tutte le radici dei pacchetti.

Prompt Assembly usa la lingua dell’interfaccia di Obsidian. Le impostazioni mostrano la versione installata, il collegamento alla guida italiana e **Scegli la cartella del pacchetto**. Per contrassegnare una cartella manualmente, crea al suo interno una nota `.code-embed-root` (file `.code-embed-root.md`).

```text
Prompt/
  .code-embed-root.md
  Inizio.md
  Condivisi/
    Stile.md
```

`Prompt/Inizio.md` → `![Condivisi/Stile##Tono]`

Il marcatore più vicino delimita l’intera espansione. I nomi brevi devono essere univoci. In caso di duplicati, scegli un percorso indicato nel messaggio di errore. I percorsi con una barra partono dalla radice del pacchetto. I pacchetti annidati sono indipendenti. Sposta la cartella insieme al marcatore per conservare i riferimenti.

## Ripristinare o trasferire un pacchetto

Nel menu della cartella di destinazione scegli **Importa pacchetto…**. ZIP ripristina sorgenti, allegati e descrizione. I JSON di My Prompt e Prolly creano note dal testo dei prompt. I riferimenti espansi durante l’esportazione rimangono testo. L’importazione crea una cartella separata, ad esempio `Prompts (2)` se il nome esiste già.

Per esportare, apri il menu della cartella radice del pacchetto. ZIP salva una copia modificabile. My Prompt e Prolly salvano i prompt espansi.

## Privacy

Prompt Assembly funziona in locale. Legge i percorsi dei file del vault per trovare i marcatori di pacchetto e legge le note solo per risolvere i riferimenti. Scrive negli appunti solo quando esegui Copy+ e non li legge mai. Dettagli: [PRIVACY.md](PRIVACY.md).

L’uso commerciale è consentito. Se distribuisci una versione modificata, includi la licenza, conserva l’attribuzione a Jakub Wajda (JavaMiner) riportata in NOTICE per il codice riutilizzato e indica i file modificati.

[Versioni](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
