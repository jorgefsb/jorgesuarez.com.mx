# Feature Specification: JorgeSuarez.com.mx · lo que el sitio personal hace hoy

**Canon**: `governance/spec-kit-canon` (Jorge, 7-dic-2026)

**Empresa**: marca personal de Jorge (JorgeSuarez.com.mx), brandkit `brandkit.jorgesuarez.com.mx`

**Pedido de Jorge**: "hay que ver lo de https://github.com/github/spec-kit para todos los productos que tenemos.. y ponerlos en sus repos de github" (7-dic-2026), aprobado el 7-dic-2026 21:14 MX.

**Forma de deshacer**: borrar la carpeta `specs/001-estado-actual-sitio-personal/` en la rama, o cerrar el PR draft sin fusionar.

**Feature Branch**: `spec-kit/estado-actual`

**Created**: 2026-12-07

**Status**: Borrador, ingeniería inversa del código en main, no es propuesta de cambio

**Input**: Describir, solo con lo que dicen los archivos, qué hace hoy el sitio `jorgesuarez.com.mx` del repo público `jorgefsb/jorgesuarez.com.mx`. Destino: `specs/001-estado-actual-sitio-personal/spec.md`.

## En claro

Es el sitio personal de Jorge. Cuenta su historia completa en una sola página y manda a cada proyecto. Está en español e inglés y se siente como un juego. Este documento es una foto de lo que hay. No pide ningún cambio.

Cómo leerlo: cada requisito termina con su fuente entre paréntesis. Lo que no se pudo comprobar está en "SIN DATO" al final.

Palabras que vas a ver:

- **Juice**: los efectos que responden cuando mueves el mouse o picas algo. El menú «Juega» deja elegir cuánto.
- **Riel**: la barra de abajo donde Moki camina y planta una bandera por capítulo.
- **Build**: el sitio ya armado. Este repo lo recibe listo y lo publica.

**Quién lo usa** (`README.es.md`, "¿Para quién es?"): gamers, gente que hace videojuegos, emprendedores, prensa y organizadores de eventos.

**Principios y leyes que aplican** (`_constitucion-main.md`): 5 (verdad con fuente), 8 (cada marca con su voz), 11 (lo mínimo que se entienda y se deshaga), L1, L4 y L7. Reglas duras 1 (una sola empresa: marca personal), 5 (brandkit y Moki), 6 (bilingüe) y 8 (en claro).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Una persona conoce a Jorge y llega a sus proyectos (Priority: P1)

Alguien entra a la portada, recorre los capítulos con scroll y encuentra ligas a cada proyecto, a las redes y al contacto.

**Why this priority**: Es el dolor que resuelve el sitio: más de 20 años de trabajo estaban repartidos y quien llegaba a un pedazo no veía el resto (`README.es.md`, "¿Qué dolor resuelve?").

**Independent Test**: Abrir `index.html` servido en local y comprobar que existen los capítulos y que el menú lleva a cada uno.

**Acceptance Scenarios**:

1. **Given** la portada, **When** carga, **Then** existen los capítulos `#home`, `#journey`, `#vehicles`, `#amber`, `#portfolio`, `#ecosystem`, `#media`, `#frameworks`, `#contact` y `#contact-cta`.
2. **Given** el menú de arriba, **When** se pica Trayectoria, Amber México, Productos, Frameworks o Conecta, **Then** la página va a ese capítulo.
3. **Given** el botón «Laboratorio», **When** se pica, **Then** abre un submenú con Moki Studio, Método Moki, GameStory, Gamedev y PapacitoOS. Se cierra con Escape o picando afuera.

---

### User Story 2 - Cambiar entre español e inglés (Priority: P2)

La persona pica ES o EN y todo el texto cambia. El sitio recuerda la elección.

**Why this priority**: El sitio se ofrece en los dos idiomas (`README.es.md`, "¿Qué es?") y la regla dura 6 lo exige.

**Independent Test**: Picar EN, recargar y comprobar que sigue en inglés. Abrir con `?lang=es` y comprobar que gana la URL.

**Acceptance Scenarios**:

1. **Given** una primera visita sin `?lang`, **When** carga, **Then** el sitio abre en español aunque el navegador esté en otro idioma.
2. **Given** la página en español, **When** se pica EN, **Then** cambian textos, `lang` del documento y atributos como `alt` y `aria-label`.
3. **Given** una elección guardada, **When** la URL trae `?lang=es` o `?lang=en`, **Then** manda la URL.

---

### User Story 3 - Elegir cuánto responde la página (Priority: P3)

Con «Juega» la persona elige Nada, Poquito, Mucho o Hardcore. Hardcore está con candado hasta encontrar los Mokis escondidos.

**Why this priority**: Es la propuesta del sitio: sentirse como un juego (`README.es.md`, "La propuesta").

**Independent Test**: Correr `npm run test:cursor`.

**Acceptance Scenarios**:

1. **Given** una visita normal, **When** carga, **Then** el nivel es Mucho, el sonido está prendido y Hardcore sale con candado.
2. **Given** el sistema pide movimiento reducido, **When** carga, **Then** el nivel es Nada, no hay capas activas y Moki está quieto.
3. **Given** los 5 Mokis del día, **When** se les da clic a los cinco, **Then** Hardcore se desbloquea.
4. **Given** la URL con `?cursor=off`, **When** carga, **Then** el cursor líquido no se monta.

---

### User Story 4 - Quien edita no rompe la caché ni los paquetes copiados (Priority: P4)

Quien cambia un CSS o JS debe subir su `?v=` en `index.html`. Quien toca un paquete copiado es detenido por la prueba de huellas.

**Why this priority**: Un archivo viejo en caché dejó la página rota 4 horas (`.github/workflows/version-assets.yml`, comentario).

**Independent Test**: Correr `npm test` con `VERIFY_ORIGIN=0` después de cambiar un byte de `vfx/cursor-liquido/1.0.1/fluid-engine.js`. Debe fallar.

**Acceptance Scenarios**:

1. **Given** un pull request que cambia un archivo de `css/` o `js/` cargado con `?v=`, **When** el `?v=` sigue igual, **Then** el workflow falla.
2. **Given** un archivo copiado cuya huella no coincide con su manifiesto, **When** corre `npm test`, **Then** termina con error y nombra el archivo.

---

### Edge Cases

- **El muro no responde o no hay publicaciones:** la sección "Lo último" se queda oculta. (`js/v2.js`, bloque 7)
- **El sitio corre en otro dominio (por ejemplo local):** "Lo último" no pide nada al muro. (`js/v2.js`, bloque 7)
- **Pantalla de 860 px o menos:** los actos marcados `data-small="flow"` dejan de fijarse y pasan a lectura normal. (`js/v2.js`, bloque 1)
- **Sin WebGL:** la página y la navegación siguen sin errores. (`scripts/test-cursor-liquido.cjs`, prueba "fallback")
- **Touch:** el fluido no reacciona al dedo y el scroll nativo no se bloquea. (`docs/cursor-integration.md`)
- **Video sin id de YouTube:** el botón no abre nada y solo hace una animación de error. (`js/v2.js`, bloque 8)
- **Página `/productos/`:** no trae riel; el código lo detecta y no truena. (`js/v2.js`, bloque 6)
- **Cargar con la página ya scrolleada:** las banderas ya alcanzadas no festejan. (`js/banderas-juice.js`)
- **Archivos de `engine/`:** el candado de caché no los cubre; su `?v=` se sube a mano. (`README.es.md`, "Para quien construye")

## PASA / FALLA *(obligatorio, L4)*

Como es ingeniería inversa, estas pruebas dicen si esta foto describe bien lo que hay.

| # | Prueba | PASA si | Evidencia (dónde) |
|---|---|---|---|
| P1 | Cada capítulo y liga de menú citados existen en `index.html` | 0 ids o anclas de este spec que no estén en el archivo | `index.html` |
| P2 | Cada requisito FR trae su fuente | 0 FR sin archivo citado | este archivo |
| P3 | No hay secretos | 0 tokens, llaves, ids de cuenta o correos | este archivo |
| P4 | Los comandos citados existen | `npm test` y `npm run test:cursor` están en `package.json` | `package.json` |

## Requirements *(mandatory)*

### Functional Requirements

#### Páginas y navegación

- **FR-001**: El sitio DEBE servir dos páginas: la portada `/` y el índice `/productos/`. (`index.html`; `productos/index.html`; `sitemap.xml`)
- **FR-002**: La portada DEBE tener los diez capítulos de la User Story 1, más una marquesina de testimonios y la sección "Lo último". (`index.html`)
- **FR-003**: El menú de arriba DEBE llevar a Trayectoria, Amber México, Productos, Frameworks y Conecta, y traer el botón "Acceso al Club" hacia `vip.jorgesuarez.com.mx`. (`index.html`, línea del HUD)
- **FR-004**: El submenú «Laboratorio» DEBE abrir y cerrar con su botón, con Escape, picando afuera o al elegir una liga. (`js/v2.js`, bloque "Menú Laboratorio")
- **FR-005**: En celular el menú DEBE abrirse con un botón de hamburguesa y cerrarse al elegir una liga. (`js/v2.js`, bloque 5)
- **FR-006**: `/productos/` DEBE listar CheatCode1k, El Diseñador y GameStory, cada uno con su liga. (`productos/index.html`)
- **FR-007**: Todo DEBE alcanzarse en un clic desde el menú, el menú Laboratorio o el mapa del pie. (`DESIGN.md`, "Reglas al editar")

#### Idioma

- **FR-008**: El sitio DEBE cambiar entre ES y EN usando los atributos `data-es` y `data-en`, y `data-es-attr-X` / `data-en-attr-X` para atributos. (`js/v2.js`, bloque 3)
- **FR-009**: El idioma DEBE elegirse así: primero `?lang=`, luego lo guardado en el navegador (`preferred-lang`), y si no hay nada, español. (`js/v2.js`, bloque 3)
- **FR-010**: Cada página DEBE declarar sus versiones `hreflang` es, en y x-default. (`index.html`; `productos/index.html`)

#### Scroll, riel y Moki

- **FR-011**: La portada DEBE montar el motor de scroll `engine/scrollcraft.js`, que no se modifica. (`js/v2.js`, cabecera y bloque 4; `DESIGN.md`)
- **FR-012**: El riel DEBE crear una bandera por capítulo, avanzar con el scroll, mostrar el título del capítulo actual y llevar a un capítulo al picar su bandera. (`js/v2.js`, bloque 6)
- **FR-013**: Cuando Moki llega a una bandera nueva, la bandera DEBE festejar una sola vez por visita, más fuerte según el nivel, y nada en Nada o con movimiento reducido. (`js/banderas-juice.js`)
- **FR-014**: La portada DEBE mostrar 5 Mokis escondidos por día, con poses distintas, sin espejo y sin tapar texto ni botones. (`index.html`, `data-moki-show="5"`; `scripts/test-cursor-liquido.cjs`, prueba "moki")

#### Juega, sonido y cursor

- **FR-015**: «Juega» DEBE ofrecer cuatro niveles: Nada, Poquito (puntos naranja, sin WebGL), Mucho (fluido de 10 px) y Hardcore (fluido de 18 px). (`docs/cursor-integration.md`, tabla; `js/cursor-conductor.js`)
- **FR-016**: La portada DEBE arrancar en Mucho, con sonido prendido, y recordar si la persona apaga el sonido. (`index.html`, atributos de `<html>`; `scripts/test-cursor-liquido.cjs`, pruebas "perfil" y "sonido")
- **FR-017**: Hardcore DEBE estar con candado hasta dar clic a los 5 Mokis. (`scripts/test-cursor-liquido.cjs`, prueba "Moki real")
- **FR-018**: Con movimiento reducido el nivel DEBE ser Nada, con la misma información y sin animación. (`docs/cursor-integration.md`; `DESIGN.md`)
- **FR-019**: La página DEBE tener un solo dueño del cursor, montado por `js/cursor-conductor.js`. `?cursor=off` lo deja sin montar en esa visita. (`js/cursor-conductor.js`)

#### Contenido en vivo y videos

- **FR-020**: "Lo último" DEBE pedir publicaciones a `muro.jorgesuarez.com.mx`, quedarse con las propias que traen imagen y mostrar hasta 6, variando de red. Solo corre en el dominio real. (`js/v2.js`, bloque 7)
- **FR-021**: Los videos DEBEN mostrarse como miniatura y cargar el reproductor de YouTube ahí mismo al dar clic. (`js/v2.js`, bloque 8)

#### Marca, buscadores y medición

- **FR-022**: El sitio DEBE usar los tokens del brandkit 0.3 copiados en `brand/0.3/tokens.css`. Si algo choca, gana el BrandKit. (`brand/0.3/manifest.json`; `DESIGN.md`)
- **FR-023**: La portada DEBE traer URL canónica, datos estructurados (Person, Organization, WebSite), `robots.txt` y `sitemap.xml` con las dos páginas. (`index.html`; `robots.txt`; `sitemap.xml`)
- **FR-024**: Las dos páginas cargan el script `pulso.js` de `pulso.jorgesuarez.com.mx`. La portada carga además un rastreador de Metricool con identificador [secreto omitido]. (`index.html`; `productos/index.html`)

#### Publicación, caché y pruebas

- **FR-025**: El sitio se sirve con GitHub Pages detrás de Cloudflare, con dominio `jorgesuarez.com.mx`. Este repo recibe el build ya armado; el código fuente del v2 vive en un repo privado. (`README.es.md`, "Hasta dónde llegamos" y "Para quien construye"; `CNAME`; `.nojekyll`)
- **FR-026**: El workflow `version-assets` DEBE fallar en un pull request si un archivo de `css/` o `js/` cambió y su `?v=` en `index.html` sigue igual. (`.github/workflows/version-assets.yml`)
- **FR-027**: `npm test` DEBE comparar la huella sha256 de cada archivo copiado contra 7 manifiestos (`brand`, `juice` y `vfx`) y, salvo `VERIFY_ORIGIN=0`, contra su origen. (`scripts/verify-vendor-sha256.mjs`; `package.json`)
- **FR-028**: `npm run test:cursor` DEBE probar la portada en Chromium: contenido ES/EN contra la línea base, niveles, Moki, sonido, teclado, movimiento reducido, celular a 375 px y sin WebGL. (`scripts/test-cursor-liquido.cjs`; `docs/cursor-integration.md`)
- **FR-029**: Una versión nueva de un paquete copiado va en carpeta nueva; no se pisa la anterior. (`scripts/verify-vendor-sha256.mjs`, comentario de cabecera)
- **FR-030**: Rollback al v1: `git revert` del commit de deploy del v2 y push a `main`. El v1 está en el tag `v1-final-2026-10-12` y la rama `v1-legacy`. (`README.es.md`)

### Lo que NO es

- No es el sitio de Amber ni de otras empresas; cada una tiene el suyo. (`README.es.md`, "¿Cuándo conviene y cuándo no?")
- No hay formularios: el contacto es por ligas y correo. (`index.html`, sin etiqueta `<form>`)
- Textos y afirmaciones no se cambian sin Jorge. (`DESIGN.md`, "Reglas al editar")

### Key Entities *(include if feature involves data)*

- **Capítulo**: sección con `data-chapter`, un id y un título. Da una bandera al riel. (`index.html`; `js/v2.js`)
- **Nivel de juice**: `off`, `subtle`, `full` o `hard`. (`js/cursor-conductor.js`)
- **Moki escondido**: escondite con id y pose; se cuenta al darle clic. (`index.html`, `data-moki-id`; `scripts/test-cursor-liquido.cjs`)
- **Publicación del muro**: `url`, `image`, `network`, `date`, `text` y `source`. (`js/v2.js`, bloque 7)
- **Manifiesto de paquete**: versión, origen y huella sha256 por archivo. (`juice/1.2.0/manifest.json`; `brand/0.3/manifest.json`)
- **Preferencias en el navegador**: idioma (`preferred-lang`), sonido y candado de Hardcore (`jz-hard`). (`js/v2.js`; `scripts/test-cursor-liquido.cjs`)

## Success Criteria *(mandatory)*

Cada criterio es algo que las fuentes ya afirman y que se puede volver a medir.

- **SC-001**: `npm test` termina con "OK (7 manifiestos)". (`scripts/verify-vendor-sha256.mjs`)
- **SC-002**: `npm run test:cursor` termina con 0 FAIL. (`scripts/test-cursor-liquido.cjs`)
- **SC-003**: No hay scroll horizontal a 320, 375, 390 y 1440 px en ningún nivel. (`scripts/test-cursor-liquido.cjs`, pruebas "móvil 375" y "matriz adicional")
- **SC-004**: El texto del candado tiene contraste de 4.5 o más sobre fondo claro y oscuro. (`scripts/test-cursor-liquido.cjs`, prueba "candado")
- **SC-005**: La portada carga sin errores de JavaScript ni archivos propios faltantes. (`scripts/test-cursor-liquido.cjs`, pruebas "carga")

## Assumptions

- Se leyó un clon de `main` hecho el 7-dic-2026. No se abrió el sitio en vivo ni se corrió ninguna prueba.
- Lo que dice un README no es prueba de producción (L7). Lo publicado se comprueba en vivo, con fecha.
- Los nombres de los niveles y las cifras (5 Mokis, 10 y 18 px, 860 px, 6 publicaciones) se copian de las fuentes tal cual.

## Fuentes

| Archivo | Qué aportó |
|---|---|
| `README.es.md` | Qué es, para quién, cómo se publica, rollback, candado de caché, licencias |
| `index.html` | Capítulos, menú, ligas, idioma, datos para buscadores, scripts cargados |
| `productos/index.html` | Índice de productos |
| `js/v2.js` | Idioma, menú, riel, "Lo último", videos, juice |
| `js/banderas-juice.js`, `js/cursor-conductor.js` | Festejo de banderas y montaje del cursor |
| `docs/cursor-integration.md` | Niveles, rollback del cursor, qué cubre la prueba |
| `scripts/verify-vendor-sha256.mjs`, `scripts/test-cursor-liquido.cjs`, `package.json` | Pruebas y comandos |
| `.github/workflows/version-assets.yml` | Candado de caché |
| `DESIGN.md`, `brand/0.3/manifest.json`, `juice/1.2.0/manifest.json` | Marca, excepciones y paquetes copiados |
| `task.md`, `SESSION_LOG.md`, `REPO_HISTORY.md`, `BRAND-ROLLOUT-AUDIT.md`, `.agent/workflows/milestone-closure.md` | Historia del v1 y del rollout de marca |
| `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `.gitignore` | Dominio, publicación y buscadores |

No se leyeron: `css/v2.css`, `css/jz-aa.css`, `engine/scrollcraft.js`, el código dentro de `juice/` y `vfx/`, `brand-guidelines.md`, `README.md` (inglés), `SESSION_LOG_2026_01_08.md` y las imágenes.

## SIN DATO

1. **Dónde está el clon.** La tarea pedía leer `jorgesuarez.com.mx/` dentro de `work`, y esa carpeta no existe. Se leyó el clon de `src2/jsc`, cuyo remoto es `jorgefsb/jorgesuarez.com.mx`. No hay `_arbol-archivos.txt` ni se confirmó la cuenta de 128 archivos.
2. **Qué versión está publicada hoy.** El README dice v2.0 en producción desde el 12-oct-2026. No se comprobó en vivo.
3. **Hosting.** `task.md` y `SESSION_LOG.md` dicen Vercel (texto del v1). El README dice GitHub Pages detrás de Cloudflare. Se tomó el README por ser más nuevo; no se verificó.
4. **Cuál es el repo privado con el código fuente del v2** y cómo llega el build a este repo. El README no lo nombra.
5. **Si las pruebas pasan hoy.** No se corrieron. `test:cursor` necesita Playwright y el commit base `673794f` en el historial.
6. **Si `version-assets` corre de verdad** en cada pull request. No hay registro de corridas en el repo.
7. **Sonido por defecto.** Un comentario de `js/v2.js` dice "Sonido apagado por defecto"; `index.html` y la prueba dicen prendido. Se tomó lo segundo.
8. **Fecha del sitemap.** La portada trae `lastmod` 2026-09-26, anterior al lanzamiento del v2. No se sabe si es descuido.
9. **`package.json`** dice versión 1.0.0 y `serve .` para arrancar; `serve` no está declarado como dependencia.
10. **Qué hace `pulso.js`** y qué datos manda. Se carga de otro dominio y no está en este repo.
11. **Si todas las ligas externas responden.** No se probó ninguna.
12. **Tema claro y oscuro elegible por la persona** (regla dura 6). El sitio alterna fondo oscuro y papel por sección; no se encontró un control de tema en lo leído.
13. **Si pasó El Ojo** (`qa/ojo`). No hay evidencia en este repo.
14. **`vfx/fluid-v2.js` y `juice/1.0.1/`**: siguen en el repo como respaldo y la portada no los carga. No se sabe si se van a borrar.
