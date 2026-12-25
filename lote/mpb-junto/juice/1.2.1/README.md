# juice 1.2.1

**Qué es:** la misma juice 1.2.0, sellada otra vez. No trae funciones nuevas.

**Por qué existe:** el 6-dic-2026 se editó `juice/1.2.0/moki/moki.js` para que Moki use los sprites del banco (cero Mokis genéricos). Eso rompió la regla de no editar una versión publicada: el archivo ya no coincide con el sha256 de `1.2.0/manifest.json`, y las páginas que instalaron la 1.2.0 antes y después de ese día traen archivos distintos. La 1.2.1 sella lo que corre hoy, con su manifest correcto, para que todas las páginas reciban exactamente los mismos bytes.

**Cambios contra 1.2.0:**
1. `moki/moki.js` y `moki/moki.src.js` cargan las poses desde `https://moki.jorgesuarez.com.mx/assets/banco/juice/` (fuente y minificado ya coinciden).
2. Las cadenas de versión dicen 1.2.1 (`Moki.version`, `JZH.version`, encabezados).
3. `manifest.json` nuevo con el sha256 de cada archivo.

**Pendiente (1.2.2):** traer al paquete los 7 sprites del banco (frente, parche, espalda, saluda, bandera, lado, tres-cuartos) para que todo salga del mismo origen, como pide el skill papacito-juice.

Funciones, instalación, presupuestos y reglas: iguales a [1.2.0](../1.2.0/README.md), cambiando `1.2.0` por `1.2.1` en las rutas.

---

# juice 1.2.1 (English)

**What it is:** the same juice 1.2.0, sealed again. No new features.

**Why:** on Dec 6, 2026 `juice/1.2.0/moki/moki.js` was edited to use the Moki sprite bank. That broke the "never edit a published version" rule: the file no longer matches the sha256 in `1.2.0/manifest.json`. 1.2.1 seals what runs today with a correct manifest, so every page gets the exact same bytes.

**Pending (1.2.2):** ship the 7 bank sprites inside the package so everything is same-origin.
