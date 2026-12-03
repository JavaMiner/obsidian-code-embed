# Prompt Assembly · Przewodnik po wersji rozwojowej

[![Release](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![License](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Test coverage](https://codecov.io/gh/JavaMiner/prompt-assembly/branch/main/graph/badge.svg)](https://codecov.io/gh/JavaMiner/prompt-assembly)
[![Release](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![License](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/JavaMiner/prompt-assembly/badge)](https://scorecard.dev/viewer/?uri=github.com/JavaMiner/prompt-assembly) [![Secret scan](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/secret-scan.yml) [![CodeQL & actionlint](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/codeql.yml) [![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

## Osadź fragment

W jednej notatce zapisz instrukcję, a w innych odwołuj się do niej w całości lub wybieraj potrzebny fragment. Przy kopiowaniu promptu wtyczka wstawia treść wskazanego źródła.

- `![Notatka.md]` — Cała notatka
- `![Notatka.md:3-8]` · `![:3-8]` — Linie włącznie
- `![Notatka.md#Styl]` — Sekcja `Styl` z nagłówkiem
- `![Notatka.md##Styl]` — Treść sekcji `Styl` bez nagłówka
- `![Notatka.md##Rozdział#Styl]` — Treść podsekcji `Styl` w sekcji `Rozdział`
- `![Notatka.md<styl>]` — Element `<styl>` wraz ze znacznikami XML `<styl>` i `</styl>`
- `![Notatka.md<<styl>>]` — Treść między `<styl>` a `</styl>`
- `![#Styl]` · `![##Styl]` — Sekcja lokalna
- `![<styl>]` · `![<<styl>>]` — Tag lokalny

🖍️ **Podświetl** — Odnośniki w tej notatce: ①. Cytowania notatki lub jej fragmentów: ②. Definicja używana w innej notatce pakietu · Marker: ta sama notatka · Import z innej notatki pakietu.

## Zdefiniuj fragment

Piszesz kilka promptów, które mają kończyć się takim samym poleceniem. Zapisz je raz w notatce `Szablony`. Gdy zmienisz tekst w tej notatce, kolejne użycie Copy+ w każdym z promptów uwzględni poprawkę.

```xml
<ZMIENNA>Podaj trzy przykłady.</ZMIENNA>
```

W innej notatce wstaw poniższy blok. Stuknij **⧉ Copy+** i wklej wynik. Otrzymasz `Podaj trzy przykłady.`

```ce
![Szablony<<ZMIENNA>>]
```

Umieść te równoważne definicje w oddzielnych notatkach lub zakończ sekcję kolejnym nagłówkiem tego samego poziomu.

```markdown
## Instrukcje
Odpowiedz po $1. Ton: ${2:rzeczowy}.
```

```xml
<styl>Odpowiedz po $1. Ton: ${2:rzeczowy}.</styl>
```

### Zmienne i odwołania w kodzie śródliniowym

Selektory tagów działają również między apostrofami i wewnątrz kodu śródliniowego. Użyj `\![<<sys:package>>]`, żeby zachować przykład dosłownie.

```md
Pakiet `![<<sys:package>>]`, notatka `![<<sys:note>>]`
```

[Pełna lista zmiennych i zasady rozwijania](SYSTEM-VARIABLES.md)

## Pierwszy prompt

W pakiecie zapisz w notatce `Ton.md` jedno zdanie, np. „Pisz krótko”. W bloku Markdown drugiej notatki wpisz <code>![Ton]</code> i kliknij **Kopiuj**. Wklejony prompt zawiera to zdanie. W ⚙️ ustawienie **Kopiuj cały blok** dołącza znaczniki Markdown. Domyślnie kopiujesz samą treść.

## Podejrzyj i skopiuj

⧉ kopiuje rozwinięty tekst. 👁️ pokazuje podgląd bloku, a dla notatki otwiera powiązany widok czytania. ⚙️ otwiera ustawienia danego typu bloku lub całej notatki. Domyślnie wybrane są bloki bez oznaczenia, Markdown (`md` / `markdown`), XML, YAML i JSON.

Na górze notatki 🔒 tworzy w tym samym folderze nową notatkę i ją otwiera. Rozwija odwołania w tekście i we wszystkich blokach. Zachowuje właściwości notatki i przykłady poprzedzone ukośnikiem odwrotnym. Oryginał pozostaje do dalszej edycji.

W ⚙️ możesz usunąć format lub dodać go na końcu listy. Pasek bloku ma domyślnie 20% krycia. Możesz to zmienić w ⚙️. Po najechaniu na blok pasek jest w pełni widoczny. 🗂️ Pakiet otwiera opis pakietu w karcie edytora. Przełącznik Etykiety obejmuje również ten przycisk. Wtyczka nadal rozpoznaje wcześniejsze znaczniki z podkreśleniem.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Wtyczka nadal rozpoznaje wcześniejsze znaczniki z podkreśleniem.

## Przekaż argumenty

Oba wywołania dają poniższy wynik. `$1`–`$9` wybierają argument, `$*` łączy wszystkie, a `${2:rzeczowy}` zastępuje brakującą lub pustą wartość. Argument zawierający przecinek ujmij w cudzysłów. Do kolejnego importu przekaż wartość jawnie.

```ce
![##Instrukcje(polsku)]
![<<styl>>(polsku)]
```

```text
Odpowiedz po polsku. Ton: rzeczowy.
```

`![Wspólne##Ton($1)]`

## Ścieżki pakietu, bloki i argumenty nazwane

Ścieżki zaczynają się w folderze bieżącej notatki (./), folderze nadrzędnym (../) lub korzeniu pakietu (/). Jeden backtick zachowuje ogrodzenie bloku, dwa zwracają samą treść. Numeracja zaczyna się od 1.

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


### Pole YAML w bieżącej notatce

Wklej poniższy przykład do jednej notatki w pakiecie. Pierwszy blok określa port domyślny. Blok Markdown o nazwie `api` zawiera własne ustawienia YAML.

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

Pod blokami wpisz dowolne odwołanie z tabeli. Prefiks `.:` oznacza bieżącą notatkę. Możesz go pominąć. Znak `|` oddziela nazwę bloku od pola.

| Zapis pełny | Skrót | Wynik |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

Jeśli pole leży pod `host`, użyj ścieżki `.host/port`. Selektor `.port` szuka klucza na najwyższym poziomie.

### Właściwości notatki

Na początku notatki `Config.md` wpisz:

~~~markdown
---
host:
  port: 443
---
~~~

W drugiej notatce `![Config.md:.host/port]` zwróci `port: 443`. Dwukropek oddziela nazwę notatki od selektora YAML. Możesz również użyć pionowej kreski: `![Config.md|.host/port]`. Dwie kropki w `![Config.md:..host/port]` wybierają samą wartość `443`.

## Ogranicz wyszukiwanie do pakietu

Otwórz menu folderu prawym kliknięciem lub długim przytrzymaniem albo wybierz folder z palety poleceń. Przy zdejmowaniu oznaczenia potwierdź ścieżkę znacznika. Każdy oznaczony folder zawsze ma kolor i **🗂️ Pakiet**. Przełącznik pokazuje **+ Korzeń** przy pozostałych folderach. Domyślnie jest wyłączony.

**Pokaż akcje przy wszystkich folderach** — Wyświetla „+ Korzeń” przy nieoznaczonych folderach i „🗂️ Pakiet” przy wszystkich korzeniach.

Wtyczka używa języka interfejsu Obsidiana. W ustawieniach Prompt Assembly znajdziesz numer wersji, odnośnik do polskiego przewodnika i przycisk **Wybierz katalog pakietu**. Aby ręcznie oznaczyć katalog, utwórz w nim notatkę `.code-embed-root` (pełna nazwa pliku to `.code-embed-root.md`).

```text
Prompts/
  .code-embed-root.md
  Start.md
  Wspólne/
    Styl.md
```

`Prompts/Start.md` → `![Wspólne/Styl##Ton]`

Najbliższy znacznik wyznacza granicę całego rozwinięcia. Krótka nazwa musi być jednoznaczna. Przy duplikacie wybierz ścieżkę podaną w błędzie. Ścieżki z ukośnikiem zaczynają się w korzeniu. Zagnieżdżone pakiety są odrębne. Przenieś katalog razem ze znacznikiem, aby zachować odwołania.

## Przywróć lub przenieś pakiet

W menu folderu docelowego wybierz **Importuj pakiet…**. ZIP odtwarza źródła, załączniki i opis. JSON My Prompt i Prolly tworzy notatki z tekstem promptów. Odwołania rozwinięte podczas eksportu pozostają tekstem. Import tworzy osobny folder, np. `Prompts (2)`, jeśli nazwa jest już zajęta.

Aby wyeksportować pakiet, otwórz menu folderu głównego pakietu. Wybierz ZIP dla kopii do dalszej edycji albo My Prompt / Prolly dla rozwiniętych promptów.

## Eksport pakietu i dane strukturalne

Od wersji **0.6.0** kliknij prawym przyciskiem folder oznaczony jako korzeń pakietu (na telefonie przytrzymaj folder). Wybierz **Eksportuj do ZIP** albo **Eksportuj do My Prompt**, a następnie kliknij nazwę pliku, aby go zapisać. ZIP zachowuje znacznik pakietu, oryginalne pliki, załączniki i ścieżki względne. JSON My Prompt zapisuje każdą notatkę Markdown jako osobny prompt z rozwiniętymi odnośnikami. Oba formaty pomijają pakiety zagnieżdżone. Zerwany odnośnik przerywa eksport JSON i wskazuje notatkę. Plik `.mp.prompt.json` wczytasz przez **Import → Local file** w [My Prompt](https://greasyfork.org/en/scripts/549921-my-prompt).

W menu korzenia wybierz **Eksportuj do Prolly**. Pobierz plik `.prolly.json` i w Prolly wybierz **Sync & backup → Backup → Import…**. W **Library** notatka `Prompts/Persona.md` trafi do folderu **Prompts**, a `Prompts/Praca/Persona.md` do **Prompts › Praca**. Prolly obsługuje dwa poziomy folderów. Dalsza część ścieżki zostaje w tytule. Kolejny import z tego samego skarbca i ścieżki aktualizuje poprzedni eksport Prolly. Wpisy zaimportowane wcześniej z JSON-a My Prompt mają osobne identyfikatory.

| Odnośnik | Wynik dla portu 443 |
| --- | --- |
| <code>![{host/port}]</code> | Obiekt JSON `{"port":443}` |
| <code>![{{host/port}}]</code> | Wartość `443` |
| <code>![.host/port]</code> | Wpis YAML `port: 443` |
| <code>![..host/port]</code> | Wartość `443` |

W bieżącej notatce selektor przeszukuje bloki JSON albo YAML w kolejności wystąpienia. Dla YAML zaczyna od właściwości notatki. Inne źródło podasz jako <code>![Config.md{{host/port}}]</code> lub <code>![Config.md:..host/port]</code>. Ukośnik po dwóch kropkach nadal oznacza folder nadrzędny, np. <code>![../Note]</code>.

### Jak łączyć odwołania

Odwołanie najpierw wskazuje źródło. Nazwany blok YAML pozwala ograniczyć wyszukiwanie pola do tego bloku. Źródłem może być bieżąca notatka, nazwa innej notatki albo ścieżka w pakiecie. Podwojenie znacznika wybiera samą treść.

| Fragment | Całość | Sama treść lub wartość |
| --- | --- | --- |
| Blok nazwany `pl` | <code>![Warianty`pl]</code> | <code>![Warianty``pl]</code> |
| Tag XML | <code>![Opis&lt;ton&gt;]</code> | <code>![Opis&lt;&lt;ton&gt;&gt;]</code> |
| Pole JSON | <code>![Config.md{host/port}]</code> | <code>![Config.md{{host/port}}]</code> |
| Sekcja Markdown | <code>![Raport#Wnioski]</code> | <code>![Raport##Wnioski]</code> |
| Pole YAML | <code>![Config.md:.host/port]</code> | <code>![Config.md:..host/port]</code> |

Zakres linii ma jeden wariant, np. <code>![Raport:3-8]</code>. W selektorze danych ukośnik schodzi do kolejnego pola. Przed nazwą pliku ukośnik oznacza korzeń pakietu, więc <code>![/Dane/Config.md:..host/port]</code> pobiera wartość z konkretnego pliku.

**Próba w dwóch notatkach.** W folderze pakietu utwórz plik `Dane.md` i wklej poniższą treść od pierwszej linii.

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

W drugiej notatce wpisz <code>![Dane##Ports]</code> i kliknij **Kopiuj**. Wklejony wynik zawiera dwie linie: `YAML = 443` i `JSON = 8080`. Najpierw wtyczka wybiera sekcję, potem rozwija odwołania zapisane w jej treści względem `Dane.md`. Tak samo mogą zagnieżdżać się tagi i bloki. Dopisanie drugiego selektora do pierwszego, np. <code>![Dane##Ports{{host/port}}]</code>, nie tworzy takiego łańcucha.

## Prywatność

Prompt Assembly działa lokalnie. Odczytuje ścieżki plików w vaulcie, żeby znaleźć znaczniki pakietów, a notatki czyta tylko po to, by rozwinąć odwołania. Do schowka zapisuje wyłącznie po uruchomieniu Copy+ i nigdy go nie odczytuje. Szczegóły: [PRIVACY.md](PRIVACY.md).


[Support](https://github.com/JavaMiner/prompt-assembly/issues/new) · [Releases](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
