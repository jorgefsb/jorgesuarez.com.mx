# Gauntlet de diseño productos · 5-dic-2026

**Sitio vivo:** https://productos.jorgesuarez.com.mx/  
**Puntaje del juez (1 a 10): 6 → 6** (tope 3 rondas; sin merge, sin deploy; Tron decide Gate y rollback).

## Cómo se juzgó
- Juez de diseño y de producto: Codex con capturas 1440x900 y 375x812 (arma Claude, juez Codex: familias distintas). No se usó cursor-agent (sin sesión en la caja).
- Barra: RULES.md (landing clara y gráfica, anti AI-slop, juice, brandkit de la marca dueña).

## Rondas
- Ronda 0: 6/10. Hueco: La primera pantalla vende la idea de probar algo gratis sin mostrar un resultado legible ni ayudar a elegir por tarea, y en móvil la primera ficha queda a casi dos pantallas de distancia.
- Ronda 2: 6/10. Hueco: La portada vende Moki Studio antes de ayudarme a elegir una app, y el catálogo mezcla ver un ejemplo con probar una herramienta.
- Ronda 3: 6/10. Hueco: Para saber si hoy puede hacer algo con su propio material o solo mirar un ejemplo, el visitante tiene que cruzar el estado, el bloque «Gratis hoy» y el botón de cada ficha.

## Veredicto final
- Diseño: El papel, Outfit y los recortes hacen reconocible el cuaderno de Jorge, pero el mosaico pierde legibilidad a 375 px y la repetición de cajas aplana el catálogo al bajar (evalué la marca con los tokens y el CSS porque la carpeta carece de DESIGN.md).
- Producto: Todavía no se vería vendible y confiable para un extraño porque los precios están claros, pero GameStory promete una entrega donde el botón solo ofrece ejemplos y El Diseñador esconde la primera revisión gratis detrás de la acción secundaria.

## Pendiente que aún marca el juez
- En `.hero h1`, escribe «Elige una app para revisar diseños, hacer juegos o jugar gratis». En `.hero .sub`, escribe «También hay herramientas para usar IA, ordenar archivos y elegir qué estudiar. Cada ficha te dice qué puedes probar gratis hoy y cuánto cuesta si hay precio publicado».
- En `.hero .acciones`, cambia «Elegir una app» por «Ver qué puedo probar gratis» y conserva el enlace directo a Moki como acción secundaria.
- En `#disenador .dos`, pon «Pedir mi revisión gratis» como botón principal con su enlace actual y deja «Ver una revisión de ejemplo» como enlace secundario. Abre `.tier.free` con «Tu primera revisión es gratis, sin tarjeta». Conserva los dos precios publicados.
- En `#g-juegos` y `.saltos`, dale a Moki su propia sección «Jugar gratis» y deja GameDev, CheatCode1k y GameStory bajo «Hacer videojuegos». Haz que la opción «Hacer videojuegos» baje a GameDev, la primera ficha de esa sección.
- En `.heroart`, recorta El Diseñador para que se lea al menos una observación completa a 375 px y usa un fotograma de juego de los recursos de Moki, si está disponible, en la pieza inferior. Cambia el rótulo de GameDev a «Guías para hacer juegos» para que quede claro qué abre.
- En `.pasos`, sustituye el recorrido genérico por tres pasos que ayuden a elegir: «Elige qué quieres hacer», «Revisa qué incluye gratis» y «Prueba la app o abre el ejemplo». En móvil, quita el recuadro y muestra los tres pasos como una lista compacta para acercar la primera ficha al selector.

## Cambios hechos (notas del constructor)

# productos · cambios r1

Archivos tocados: `index.html` y `estilo.css`. Sin imágenes nuevas, sin JS nuevo, sin tocar ligas ni precios.
Capturas revisadas a 1440x900 y 375x812 (sin scroll horizontal, sin encimados).

## Qué cambió (por arreglo del juez)

1. **Hero**: titular, apoyo y botón «Ver el catálogo» con el texto pedido. Se quitó `.kicker`.
2. **Ejemplo real**: las tres capturas encimadas se cambiaron por un recorte CSS del fotograma de `img/gamestory.webp` con el rótulo «Ejemplo de GameStory · video de 20 segundos». Moki queda en una columna aparte, fuera del recorte. Se quitó el sticker «9 apps con parte gratis».
3. **Móvil 375**: hero con 16 px arriba y abajo, recorte de 172 px de alto (tope pedido: 200), `.pasos` después de `#apps`. En la primera pantalla se leen título, botón, ejemplo, «Las apps», los cuatro saltos, la leyenda de estados, «Revisar un diseño» y asoma la primera ficha.
4. **Catálogo por tarea**: cuatro grupos con encabezado visible y cuatro enlaces de salto en el encabezado: Revisar un diseño (El Diseñador), Crear y estudiar videojuegos (CheatCode1k, GameDev, Moki Studio, GameStory), Usar IA y ordenar archivos (Tokens, MPB, PepeTeAyuda), Elegir qué estudiar (EligeBien).
5. **Ficha**: nombre, estado y descripción van arriba de la captura. En GameDev la captura se recorta a la ruta «Quiero entrar» y la descripción es «Guías gratis para hacer y vender videojuegos».
6. **Botones alineados con lo gratis**: los cuatro pedidos, más «Probar una revisión gratis», «Ver los juegos desarmados», «Usar IA gratis» y «Empezar la exploración». Todas las ligas son las mismas de antes.
7. **Estados**: leyenda de Funciona / Demo / Casi lista junto a «Las apps». El Diseñador dice «Hoy ofrece 1 revisión gratis» junto al estado. Cada ficha Demo dice en «Gratis hoy» cuál es la parte disponible.
8. **Precios**: «Gratis hoy» antes de «Lo completo». Tokens, GameDev y Moki Studio: «Uso completo gratis». Sin tarifa: «Aún no publicamos precio. Te avisamos antes de cobrar.» El Diseñador: «100 MXN por revisión» y «o 100 MXN al mes» en dos líneas (mismos montos).
9. **Pasos**: una sola franja de papel con tres bloques, líneas e íconos de 2 px, con los tres títulos pedidos.
10. **Copy sin tecnicismos**: Tokens y MPB con las frases pedidas. En Tokens también salió «llave» de «Gratis hoy».
11. **Contraste**: texto de `.btn` y `.logo span` en `#22211F`; `.chip.ok`, `.free .lbl` y la nota de estado en `#1E6536`. «Ver apps» y el logo miden 44 px de alto.
12. **Botón**: sombra de tinta fija, presión con `transform` en `:active`, contorno de 2 px en `:focus-visible`, sin desplazamiento con `prefers-reduced-motion`. La sombra solo está en el botón del hero y los de las fichas.

## Decisiones propias

- En escritorio los pasos siguen entre el hero y el catálogo (con `order`); en el HTML y en móvil van después de `#apps`.
- Los grupos de una sola ficha (El Diseñador, EligeBien) usan en escritorio una ficha ancha con la captura a la derecha, para no dejar dos tercios de fila vacíos. El grupo de videojuegos va a cuatro columnas desde 1100 px.
- En móvil «Gratis hoy» y «Lo completo» se apilan, para que el precio de El Diseñador no se parta en cuatro renglones.
- En móvil la leyenda de estados se acorta («completa», «una parte o ejemplos», «faltan detalles») para que quepa la primera ficha; en escritorio va la frase completa.
- Nombres de app pasaron de `h3` a `h4` porque el encabezado de grupo ahora es `h3`.
- La captura de cada ficha sigue siendo liga, pero sale del orden de tabulación (el botón ya lleva al mismo lugar).
- `--tinta` ahora es el `#22211F` del brandkit; el `.com.mx` del logo va en tinta con subrayado naranja.

## Para revisar

- El texto de la leyenda de estados y las frases nuevas de «Gratis hoy» en las fichas Demo los redacté a partir del copy que ya estaba. No pude ver las apps, así que conviene que alguien confirme que describen bien cada una (sobre todo CheatCode1k, PepeTeAyuda y la definición de «Casi lista»).
- El titular y el apoyo quedan como los dictó el juez; el apoyo ocupa 4 renglones a 375 px (la regla pide máximo 3).
- No hice el arranque ni el reporte de GBrain porque la tarea pedía no usar red fuera de localhost.
- El sitio se sirve en `http://127.0.0.1:8104/work/productos/`; la raíz de 8104 muestra el listado de carpetas.


# productos · cambios r2

Archivos tocados: `index.html` y `estilo.css`. Sin imágenes nuevas, sin JS nuevo, sin tocar precios.
Capturas revisadas a 1440x900 y 375x812 en `http://127.0.0.1:8104/work/productos/` (ahí sí aparece `.hero h1`; sin scroll horizontal, sin encimados).

## Pendiente que NO pude arreglar (arreglo 1, el de mayor impacto)

`http://127.0.0.1:8104/` sigue mostrando el listado de carpetas. La causa está en `loop.py`, fuera de mi carpeta de trabajo, y el servidor ya está corriendo:

- `serve()` define `class R(H): directory=d`, pero `SimpleHTTPRequestHandler.__init__` pisa ese atributo con `os.getcwd()` cuando no recibe `directory`. Los seis puertos sirven la raíz del gauntlet, no la carpeta de cada producto.
- Arreglo de una línea en `loop.py`: `R=functools.partial(H,directory=d)` (con `import functools`) en vez de la subclase. Con eso `/` sirve `index.html` y ya no hay listado.
- Mientras tanto, la página correcta se ve en `/work/productos/`. Si el juez vuelve a capturar `/`, verá otra vez el índice.

## Qué cambió (por arreglo del juez)

2. **Botón del hero**: «Jugar gratis en Moki Studio», con la misma liga que el botón de `#moki`. «Ver todas las apps» queda como enlace secundario a `#apps`. Quité «Ver apps» del encabezado para dejar un solo enlace secundario.
3. **Titular y apoyo**: los dos textos pedidos.
4. **Imagen del hero**: `img/moki.webp` NO contiene una escena jugable; es la portada del sitio de Moki Studio. La muestro completa con el rótulo «Moki Studio · así se ve hoy», sin llamarla juego ni inventar nombre. Quité la mascota suelta porque la portada ya trae a Moki y quedaba duplicada. A 375 x 812 se ven completos título, apoyo, botón, enlace e imagen.
5. **El Diseñador**: no pude confirmar si la revisión en vivo funciona (sin red). Por eso la acción principal ahora es «Ver una revisión de ejemplo», que va a `https://disenador.jorgesuarez.com.mx/#ejemplo` (la sección `id="ejemplo"` existe en la copia del sitio vivo). La revisión gratis sigue anunciada en «Gratis hoy». No puse «aún no está disponible» porque tampoco me consta que esté caída.
6. **Estados**: cada ficha dice junto al nombre qué se puede hacer hoy («Hoy juegas en el navegador», «Hoy ves videos de ejemplo», etc.). GameStory y PepeTeAyuda: «Demo de ejemplo». MPB y EligeBien: «Prueba con tus datos». CheatCode1k sigue en «Demo».
7. **Precios**: «Gratis hoy» y «Lo completo» van antes de la captura. El Diseñador conserva sus dos importes. GameDev dice «Todas las guías son gratis». Sin tarifa: «Aún no publicamos precio. Te avisamos antes de cobrar.» En las gratis volvió la nota original «No cobramos por esta.»
8. **Atajos**: «Jugar gratis» va primero, en naranja, directo a `#moki`. «Usar IA» (Tokens, MPB) y «Ordenar archivos» (PepeTeAyuda) son ahora dos grupos y dos atajos. El Diseñador: «recibes una lista de cambios para mejorar tu diseño».
9. **Cómo funciona**: encabezado visible y tres pasos de una línea con los textos pedidos. Va después del hero en el HTML y en los dos tamaños (quité el reordenamiento con `order`).
10. **Estilo**: fichas, capturas, atajos y etiquetas solo en papel, tinta y naranja; salieron los verdes y ámbar. Outfit 700 en titulares, botones y etiquetas, Inter 400 en texto (ya no se carga Inter 600). Radios 6 y 12 del brandkit. A 375 px todo va en una columna y cada captura está recortada a su resultado (variables `--x --y --w --h` en cada `.shot`). Foco de 3 px, botones y enlaces de 44 px, pie incluido.

## Decisiones propias

- Moki Studio pasó al primer lugar de su grupo, porque es la acción principal de la página.
- «Funciona» y «Casi lista» son los estados que ya publicaba el sitio original; no pude comprobarlos yo. La leyenda quedó en tres renglones: Funciona, Demo o prueba, Casi lista.
- Los recortes amplían la imagen; en escritorio la captura de El Diseñador y la de MPB se ven algo suaves. Con capturas nuevas de mayor tamaño se arregla.
- En escritorio, las fichas de grupos de una o dos apps llevan la captura a la derecha.

## Para revisar

- Confirmar si la revisión en vivo de El Diseñador funciona hoy. Si sí, el botón puede volver a «Probar una revisión gratis»; si no, cambiar «Gratis hoy» por «La revisión en vivo aún no está disponible».
- Confirmar que en MPB y EligeBien la persona sí usa sus propios datos, y que PepeTeAyuda sigue siendo demo (su captura dice «Lista de espera abierta»).
- Contraste: no corrí una herramienta; calculé a mano las parejas nuevas (tinta sobre naranja, papel sobre tinta, gris `#5A534A` y naranja oscuro `#A83A12` sobre papel) y todas pasan de 4.5:1.
- No hice el arranque ni el reporte de GBrain porque la tarea pedía no usar red fuera de localhost.


# productos · cambios ronda 3

Archivos tocados: `index.html` y `estilo.css`. Nada de imágenes, precios, ligas de pago, robots ni scripts.

## Aplicado tal cual
1. **Titular y apoyo** nuevos en `.hero h1` y `.sub` (texto exacto del juez).
2. **Acciones**: el naranja ahora es «Elegir una app» → `#apps`. «Jugar gratis en Moki Studio» queda como enlace secundario (flecha →).
4. **Móvil**: `.pasos` vive ahora después de `.saltos` (dentro de `#apps`, mismo orden en escritorio). `.heroart` es un recorte 16:9. A 375 × 812 se ven las seis tareas en dos columnas, con botones de 44 px. Sin scroll horizontal.
5. **El Diseñador**: «Gratis hoy» abre con «Hoy puedes ver una revisión de ejemplo». Agregué el enlace «Pedir mi revisión gratis». Se conservan «100 MXN por revisión» y «100 MXN al mes».
6. **Estados**: solo «Funciona», «Demo» y «Casi lista» en fichas y leyenda. Se quitó la línea `.hoy`; la acción concreta quedó en «Gratis hoy» («Ves videos de ejemplo», «Creas un texto con tus datos», etc.). La etiqueta va a la derecha del nombre.
7. **Pasos**: «1. Elige una tarea», «2. Abre la app o su ejemplo», «3. Juega, lee o crea tu resultado según la ficha».
8. **Fichas**: el botón va después de las dos tarjetas de precio y antes de la captura (en escritorio la captura conserva su lugar con `order`). Moki, GameDev y Tokens: «Gratis» es el único texto de «Lo completo».
9. **MPB** se llama «Instrucciones para tu IA» con «MPB» chiquito al lado. **CheatCode1k**: «análisis de videojuegos» y botón «Leer los análisis».
10. **PepeTeAyuda**: fuera Moki con carpetas; botón «Ver el informe de ejemplo».

## Decisiones (lo que no se pudo hacer literal y por qué)
- **3. Captura de una partida real**: no existe ninguna en `img/` y las reglas prohíben agregar imágenes binarias y usar la red. No rotulé nada como «Una partida en Moki Studio» porque sería falso. En su lugar el hero muestra tres recortes reales (revisión de ejemplo de El Diseñador, guía de GameDev, Moki), uno por cada tarea del titular, rotulado «Capturas reales de tres apps»; cada recorte baja a su ficha. Ataca el hueco principal: la portada ya no vende Moki antes de ayudar a elegir. **Pendiente:** subir una captura de partida.
- **2. Liga a la pantalla de juego**: no hay URL verificada de esa pantalla (sin red). El enlace sigue yendo a la portada de Moki para no inventar una ruta rota. **Pendiente:** dar la URL exacta.
- **5. Revisión propia**: la captura del sitio muestra «Auditar gratis · La primera es gratis · Sin cuenta ni tarjeta», así que la traté como disponible. El enlace va a la portada de El Diseñador (donde está ese botón), no a un ancla inventada.
- **8. ¿Pide correo?**: solo Tokens lo dice («Te pide tu correo para registrarte»). Para Moki y GameDev no afirmé «no pide correo» porque no está verificado; dice qué haces («Juegas en el navegador, sin instalar nada», «Lees todas las guías»).
- **10. Informe de ejemplo**: tampoco hay captura del informe. Puse un esquema en HTML rotulado «Ejemplo ilustrativo · las tres partes del informe» (qué hay, qué falta, qué sigue), sin datos inventados. El botón sigue apuntando a la portada de PepeTeAyuda (no hay ancla verificada de la muestra). En «Gratis hoy» aclaré que para usarla con tus archivos hay lista de espera (lo dice su portada).
- **6.** MPB y EligeBien pasaron de «Prueba con tus datos» a «Demo»; la diferencia con las de solo ejemplo se lee en «Gratis hoy» («Creas…», «Haces…» frente a «Ves…»).
- Quité el naranja del atajo «Jugar gratis» para que en la primera pantalla haya una sola acción naranja.

## Revisado
Capturas con `shoot.py` en 1440 y 375: sin encimados ni scroll horizontal; las seis tareas entran en la primera pantalla móvil.


## Cómo usar este PR
Los archivos de esta carpeta son la versión mejorada de los archivos del sitio vivo (misma ruta relativa). Son una propuesta sobre el sitio publicado, no sobre `main` del repo. No cambia precios, ligas de pago ni lógica. Revisar con Tron antes de pasarlo a la fuente real.

## Segundo juez (Claude, sesión nueva, capturas finales)
- Puntaje: 7/10
- Diseño: Cuaderno de campo bien aplicado y honesto, con capturas reales y estados claros, pero el hero es tímido, las capturas son demasiado chicas y oscuras para leerse y el catálogo pesa más como formulario que como vitrina.
- Producto: Todavía no: un extraño entiende qué hay y qué es gratis y la franqueza de 'Demo / Casi lista' da confianza, pero la mayoría son demos, hay nombres y siglas internas (Tokens, MPB, Master Prompt) y la única app lista para usar no está al frente.
- Hueco principal: La app que sí funciona y es gratis (Moki Studio) no es la protagonista: el botón principal solo hace scroll, la primera ficha es una 'Casi lista' de pago, y entre el hero y esa ficha hay tres franjas de chips, pasos y leyenda.

## Dónde van estos archivos
Carpeta de propuesta `design-gauntlet-2026-12-05/productos/`: no pisa nada del repo. Son copias de los archivos del sitio publicado (mismas rutas relativas dentro de esa carpeta). Sin merge, sin deploy; Tron decide Gate y rollback.
