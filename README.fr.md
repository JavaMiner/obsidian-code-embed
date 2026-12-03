# Prompt Assembly · Guide de la version de développement

[![Version](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licence](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Test coverage](https://codecov.io/gh/JavaMiner/prompt-assembly/branch/main/graph/badge.svg)](https://codecov.io/gh/JavaMiner/prompt-assembly)
[![Version](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licence](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/JavaMiner/prompt-assembly/badge)](https://scorecard.dev/viewer/?uri=github.com/JavaMiner/prompt-assembly) [![Secret scan](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

## Insérer un fragment

Enregistrez une consigne dans une note et réutilisez la note entière ou un passage dans d’autres prompts. La copie du prompt insère le texte référencé.

- `![Note.md]` — Note entière
- `![Note.md:3-8]` · `![:3-8]` — Lignes, bornes incluses
- `![Note.md#Style]` — Section `Style` avec son titre
- `![Note.md##Style]` — Contenu de la section `Style` sans son titre
- `![Note.md##Chapitre#Style]` — Contenu de la sous-section `Style` dans `Chapitre`
- `![Note.md<style>]` — Élément `<style>` avec les balises XML `<style>` et `</style>`
- `![Note.md<<style>>]` — Contenu entre `<style>` et `</style>`
- `![#Style]` · `![##Style]` — Section locale
- `![<style>]` · `![<<style>>]` — Balise locale

🖍️ **Surligner** — Références dans la note : ①. Citations de la note ou de ses fragments : ②. Définition citée par une autre note du paquet · Marqueur : note active · Import depuis une autre note du paquet.

## Définir un fragment

Conservez la consigne finale commune à plusieurs prompts dans une note nommée `Modèles`. Si vous la modifiez, la prochaine copie de chaque prompt utilisera le nouveau texte.

```xml
<VARIABLE>Donnez trois exemples.</VARIABLE>
```

Insérez le bloc suivant dans une autre note. Sélectionnez **⧉ Copy+**, puis collez le résultat : `Donnez trois exemples.`

```ce
![Modèles<<VARIABLE>>]
```

Placez ces définitions équivalentes dans deux notes distinctes ou terminez la section par un autre titre de même niveau.

```markdown
## Instructions
Répondez en $1. Ton : ${2:direct}.
```

```xml
<style>Répondez en $1. Ton : ${2:direct}.</style>
```

### Variables et balises en ligne

Les sélecteurs de balise fonctionnent aussi entre apostrophes et dans le code en ligne. Écrivez `\![<<sys:package>>]` pour conserver le texte littéral.

```md
Paquet `![<<sys:package>>]`, note `![<<sys:note>>]`
```

[Liste des variables et règles de substitution](SYSTEM-VARIABLES.md)

## Votre premier prompt

Dans un paquet, enregistrez une consigne comme « Soyez concis » dans `Ton.md`. Dans un bloc Markdown d’une autre note, saisissez <code>![Ton]</code> et cliquez sur **Copier**. Collez le texte pour retrouver la consigne. Dans ⚙️, **Copier le bloc entier** inclut les délimiteurs Markdown. Par défaut, seul le contenu est copié.

## Prévisualiser et copier

⧉ copie le texte développé. 👁️ affiche le bloc ou ouvre un volet de lecture lié à la note. ⚙️ ouvre les réglages du langage ou de la note. Par défaut, les blocs sans langage, Markdown (`md` / `markdown`), XML, YAML et JSON sont sélectionnés.

En haut de la note, 🔒 crée et ouvre une copie dans le même dossier, avec les références développées dans le texte et tous les blocs. Les propriétés et la note originale sont conservés.

Dans ⚙️, supprimez un format ou ajoutez-en un en fin de liste. La barre du bloc a une opacité de 20 % au repos, réglable via ⚙️. Elle devient opaque au survol du bloc. 🗂️ Paquet ouvre la description du paquet dans un onglet de l’éditeur. Son libellé peut aussi être masqué. Les anciens marqueurs avec un tiret bas restent reconnus.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Les anciens marqueurs avec un tiret bas restent reconnus.

## Passer des arguments

Les deux appels donnent le résultat ci-dessous. `$1`–`$9` sélectionnent un argument, `$*` réunit tous les arguments et `${2:direct}` fournit une valeur par défaut lorsque le deuxième argument est absent ou vide. Entourez de guillemets les arguments contenant des virgules. Transmettez explicitement les arguments aux inclusions imbriquées.

```ce
![##Instructions(français)]
![<<style>>(français)]
```

```text
Répondez en français. Ton : direct.
```

`![Commun##Ton($1)]`

## Chemins de paquet, blocs et arguments nommés

Les chemins partent du dossier de la note (./), du dossier parent (../) ou de la racine du paquet (/). Un accent grave inclut les délimiteurs, deux renvoient le contenu seul. Les blocs sont numérotés à partir de 1.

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


### Un champ YAML dans la note actuelle

Collez cet exemple dans une note du paquet. Le premier bloc définit le port par défaut. Le bloc Markdown nommé `api` contient ses propres paramètres YAML.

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

Sous les blocs, saisissez l’une des deux formes. Le préfixe facultatif `.:` désigne la note actuelle. La barre verticale sépare le nom du bloc du champ.

| Forme complète | Forme courte | Résultat |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

Pour un port sous `host`, utilisez `.host/port`. Le sélecteur `.port` cherche une clé au premier niveau.

### Propriétés de la note

Au début de `Config.md`, saisissez:

~~~markdown
---
host:
  port: 443
---
~~~

Dans une autre note, `![Config.md:.host/port]` renvoie `port: 443`. Le caractère deux-points sépare le nom de la note du sélecteur YAML. La barre verticale convient aussi : `![Config.md|.host/port]`. Les deux points successifs dans `![Config.md:..host/port]` sélectionnent la valeur seule, `443`.

### Choisir un fragment

| Fragment | Avec son libellé | Contenu seul |
| --- | --- | --- |
| Bloc nommé | <code>![Config`api]</code> | <code>![Config``api]</code> |
| Section | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| Balise XML | <code>![Style&lt;tone&gt;]</code> | <code>![Style&lt;&lt;tone&gt;&gt;]</code> |
| Champ d’objet | <code>![Config.md{host/port}]</code> | <code>![Config.md{{host/port}}]</code> |
| Champ YAML | <code>![Config.md:.host/port]</code> | <code>![Config.md:..host/port]</code> |

## Limiter la recherche à un paquet

Ouvrez le menu du dossier par clic droit ou appui long, ou choisissez un dossier dans la palette de commandes. Confirmez le chemin du marqueur avant de le retirer. Chaque dossier marqué affiche sa couleur et **🗂️ Paquet**. Activez **Afficher les actions sur tous les dossiers** pour afficher aussi **+ Racine** sur les dossiers sans marqueur. Cette option est désactivée par défaut.

Prompt Assembly utilise la langue de l’interface d’Obsidian. Ses réglages affichent la version installée, un lien vers le guide français et **Choisir le dossier du paquet**. Pour marquer un dossier manuellement, créez-y une note `.code-embed-root` (fichier `.code-embed-root.md`).

```text
Prompts/
  .code-embed-root.md
  Départ.md
  Commun/
    Style.md
```

`Prompts/Départ.md` → `![Commun/Style##Ton]`

Le marqueur le plus proche délimite toute la résolution. Un nom court doit être unique. En cas d’ambiguïté, choisissez un chemin proposé dans le message d’erreur. Un chemin contenant une barre oblique part de la racine du paquet. Les paquets imbriqués sont distincts. Déplacez le dossier avec son marqueur pour conserver les références.

## Restaurer ou transférer un paquet

Dans le menu du dossier de destination, choisissez **Importer un paquet…**. Le ZIP restaure les sources, les pièces jointes et la description. Le JSON My Prompt ou Prolly crée des notes à partir du texte des prompts. Les références développées à l’export restent du texte. L’import crée un dossier distinct, par exemple `Prompts (2)` si le nom existe déjà.

Pour exporter, ouvrez le menu du dossier racine du paquet. ZIP conserve une copie modifiable. My Prompt et Prolly enregistrent les prompts développés.

## Confidentialité

Prompt Assembly fonctionne en local. Il lit les chemins de fichiers du coffre pour trouver les marqueurs de paquet et lit les notes uniquement pour résoudre les références. Il n’écrit dans le presse-papiers que lorsque vous lancez Copy+ et ne le lit jamais. Détails : [PRIVACY.md](PRIVACY.md).

L’utilisation commerciale est autorisée. Si vous distribuez une version modifiée, joignez la licence, conservez la mention de Jakub Wajda (JavaMiner) figurant dans NOTICE pour le code repris et signalez les fichiers modifiés.

[Versions](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
