# Prompt Assembly · Guía de la versión de desarrollo

[![CI](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JavaMiner/prompt-assembly/actions/workflows/ci.yml) [![Versión](https://img.shields.io/github/v/release/JavaMiner/prompt-assembly)](../../releases) [![Licencia](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE)

[PL](README.pl.md) · [EN](README.md) · [DE](README.de.md) · [FR](README.fr.md) · [ES](README.es.md) · [NL](README.nl.md) · [IT](README.it.md)

**Code Embed pasa a llamarse Prompt Assembly.** Si lo instalaste desde el catálogo de complementos de la comunidad, busca las actualizaciones allí como siempre. El nuevo nombre aparecerá al instalar la versión que incluya el cambio. Se conserva el identificador `code-embed`, junto con tus ajustes y los marcadores de paquete. Para actualizar manualmente, copia los tres [archivos de la versión](../../releases/latest) en la carpeta existente `.obsidian/plugins/code-embed/`.

## Tu primer prompt

En un paquete, guarda una instrucción como «Escribe con brevedad» en `Ton.md`. En un bloque Markdown de otra nota escribe <code>![Ton]</code> y pulsa **Copiar**. Al pegar aparecerá la instrucción. En ⚙️, **Copiar el bloque completo** incluye los delimitadores Markdown. Por defecto se copia el contenido.

### Restaurar o transferir un paquete

En el menú de la carpeta de destino, elige **Importar paquete…**. ZIP restaura los archivos originales, los adjuntos y la descripción. Los JSON de My Prompt y Prolly crean notas con el texto de los prompts. Las referencias expandidas al exportar quedan como texto. La importación crea otra carpeta, por ejemplo `Prompts (2)` si el nombre ya existe.

Para exportar, abre el menú de la carpeta raíz del paquete. ZIP guarda una copia editable. My Prompt y Prolly guardan los prompts expandidos.

### Elegir un fragmento

| Fragmento | Con su etiqueta | Solo contenido |
| --- | --- | --- |
| Bloque con nombre | <code>![Config`api]</code> | <code>![Config``api]</code> |
| Sección | <code>![Report#Summary]</code> | <code>![Report##Summary]</code> |
| Etiqueta XML | <code>![Style&lt;tone&gt;]</code> | <code>![Style&lt;&lt;tone&gt;&gt;]</code> |
| Campo de objeto | <code>![Config.json{host/port}]</code> | <code>![Config.json{{host/port}}]</code> |
| Campo YAML | <code>![Config.yaml.host/port]</code> | <code>![Config.yaml..host/port]</code> |

## Rutas de paquete, bloques y argumentos con nombre

Las rutas parten de la carpeta de la nota (./), de la carpeta superior (../) o de la raíz del paquete (/). Un acento grave incluye los delimitadores y dos devuelven solo el contenido. La numeración empieza en 1.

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


### Un campo YAML en la nota actual

Pega este ejemplo en una nota del paquete. El primer bloque define el puerto predeterminado. El bloque Markdown llamado `api` contiene sus propios ajustes YAML.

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

Escribe cualquiera de las dos formas debajo de los bloques. El prefijo opcional `.:` indica la nota actual. La barra vertical separa el nombre del bloque del campo.

| Forma completa | Forma corta | Resultado |
| --- | --- | --- |
| <code>![.:.port]</code> | <code>![.port]</code> | `port: 80` |
| <code>![.:`api&#124;.port]</code> | <code>![`api&#124;.port]</code> | `port: 443` |
| <code>![.:`api&#124;..port]</code> | <code>![`api&#124;..port]</code> | `443` |

Para un puerto dentro de `host`, usa `.host/port`. El selector `.port` busca una clave de primer nivel.

## Definir un fragmento

Guarda la instrucción final de varios prompts en una nota llamada `Plantillas`. Si la editas, la próxima copia de cada prompt incluirá el cambio.

```xml
<VARIABLE>Da tres ejemplos.</VARIABLE>
```

Inserta el siguiente bloque en otra nota. Pulsa **⧉ Copy+** y pega el resultado: `Da tres ejemplos.`

```ce
![Plantillas<<VARIABLE>>]
```

Coloca estas definiciones equivalentes en notas distintas o termina la sección con otro encabezado del mismo nivel.

```markdown
## Instrucciones
Responde en $1. Tono: ${2:directo}.
```

```xml
<estilo>Responde en $1. Tono: ${2:directo}.</estilo>
```

### Variables y etiquetas en línea

Los selectores de etiquetas también funcionan entre comillas simples y en código en línea. Escribe `\![<<sys:package>>]` para conservar el texto literal.

```md
Paquete `![<<sys:package>>]`, nota `![<<sys:note>>]`
```

[Variables y reglas de expansión](SYSTEM-VARIABLES.md)

## Insertar el fragmento

Los dos puntos solo introducen un intervalo de líneas. `![:3-8]` selecciona las líneas 3 a 8 de la nota actual.

- `![Plantillas]` — Nota completa
- `![Plantillas:3-8]` — Líneas, extremos incluidos
- `![Plantillas#Estilo]` — Sección con encabezado
- `![Plantillas##Estilo]` — Contenido de la sección
- `![Plantillas##Capitulo#Estilo]` — Contenido de la subsección
- `![Plantillas<estilo>]` — Elemento con sus etiquetas
- `![Plantillas<<estilo>>]` — Contenido del elemento
- `![#Estilo]` · `![##Estilo]` — Sección local
- `![<estilo>]` · `![<<estilo>>]` — Etiqueta local

🖍️ **Resaltar** — Referencias en la nota: ①. Citas de la nota o sus fragmentos: ②. Definición citada por otra nota del paquete · Marcador: nota actual · Importación desde otra nota del paquete.

## Pasar argumentos

Ambas llamadas producen el resultado siguiente. `$1`–`$9` seleccionan un valor, `$*` los une y `${2:directo}` sustituye un valor ausente o vacío. Pon entre comillas los argumentos que contengan comas. Pasa los valores explícitamente a las inserciones anidadas.

```ce
![##Instrucciones(español)]
![<<estilo>>(español)]
```

```text
Responde en español. Tono: directo.
```

`![Compartido##Tono($1)]`

## Previsualizar y copiar

⧉ copia el texto expandido. 👁️ muestra el bloque o abre un panel de lectura vinculado a la nota. ⚙️ abre los ajustes del lenguaje o de la nota. Por defecto se seleccionan los bloques sin lenguaje, Markdown, XML y CE.

En la parte superior de la nota, 🔒 crea y abre una copia en la misma carpeta, con las referencias expandidas en el texto y en todos los bloques. Conserva las propiedades y la nota original.

En ⚙️ puedes eliminar formatos o añadirlos al final de la lista. La barra del bloque tiene una opacidad del 20 % en reposo, ajustable en ⚙️. Al pasar el puntero por el bloque se vuelve opaca. 🗂️ Paquete abre la descripción del paquete en una pestaña del editor. Su etiqueta también se puede ocultar. Los marcadores anteriores con guion bajo siguen funcionando.

⚙️ → `[name].perm.[date].v[version].md` → `test.perm.20261206.v1.md` Los marcadores anteriores con guion bajo siguen funcionando.

## Limitar la búsqueda a un paquete

Abre el menú de la carpeta con un clic derecho o una pulsación larga, o elige una carpeta en la paleta de comandos. Confirma la ruta del marcador al quitarlo. Cada carpeta marcada muestra su color y **🗂️ Paquete**. La opción, desactivada por defecto, muestra **+ Raíz** en las demás carpetas.

**Mostrar acciones en todas las carpetas** — Muestra «+ Raíz» en las carpetas sin marcador y «🗂️ Paquete» en todas las raíces de paquete.

Prompt Assembly utiliza el idioma de la interfaz de Obsidian. Sus ajustes muestran la versión instalada, un enlace a la guía en español y **Elegir carpeta del paquete**. Para marcar una carpeta manualmente, crea dentro una nota `.code-embed-root` (archivo `.code-embed-root.md`).

```text
Prompts/
  .code-embed-root.md
  Inicio.md
  Compartido/
    Estilo.md
```

`Prompts/Inicio.md` → `![Compartido/Estilo##Tono]`

El marcador más cercano delimita toda la expansión. Los nombres cortos deben ser únicos. Si hay duplicados, utiliza una ruta indicada en el mensaje de error. Las rutas con barra parten de la raíz del paquete. Los paquetes anidados son independientes. Mueve la carpeta con su marcador para conservar las referencias.

## Instalación

Descarga `main.js`, `manifest.json` y `styles.css` de la [última versión](../../releases/latest) y cópialos en `.obsidian/plugins/code-embed/` dentro de tu bóveda. Después activa **Prompt Assembly** en Ajustes → Complementos de la comunidad. Los mismos tres archivos funcionan en Windows, macOS, Linux, iOS y Android; el complemento no está limitado al escritorio. En el móvil, copia la carpeta con tu servicio de sincronización o con la aplicación Archivos.

Los archivos de las versiones desde la 0.3.5 incluyen atestaciones de compilación de GitHub. Para verificarlas:

```sh
gh attestation verify main.js -R JavaMiner/prompt-assembly
```

Para compilar desde el código fuente:

```sh
npm ci
npm run build
npm test
```

Después copia `dist/{main.js,manifest.json,styles.css}` en la misma carpeta.

## Privacidad

Prompt Assembly funciona de forma local. Lee las rutas de archivo de la bóveda para encontrar marcadores de paquete y lee notas solo para resolver referencias. Escribe en el portapapeles únicamente cuando ejecutas Copy+ y nunca lo lee. Detalles: [PRIVACY.md](PRIVACY.md).

Se permite el uso comercial. Al distribuir una versión modificada, incluye la licencia, conserva la atribución a Jakub Wajda (JavaMiner) de NOTICE para el código reutilizado e identifica los archivos modificados.

[Versiones](../../releases) · [Apache 2.0](LICENSE) · Jakub Wajda · [Buy me a coffee](https://buymeacoffee.com/javaminer) · [PayPal](https://www.paypal.me/JakubWajda363) · [Wise](https://wise.com/pay/me/jakubw238) · [Revolut](https://revolut.me/jakubwt6) · [Ko-fi](https://ko-fi.com/x480447)
