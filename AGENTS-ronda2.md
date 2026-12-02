# AGENTS — Ronda 2 (correcciones finales del prototipo)

Contexto: leer primero `AGENTS.md` (reglas de dominio, roles y datos semilla). Esta ronda NO cambia las reglas: solo corrige errores, completa lo que falta y limpia el código. Una tarea por vez, con commit al terminar cada una, y `npm test` en verde.

## Bloque A — Errores visibles (prioridad máxima)

**A1. Texto roto.** Los modales "Nuevo cheque" y "Registrar service" muestran `Ã—` en el botón de cerrar. Unificar TODOS los botones de cierre a `×` (hoy algunos son `x`).

**A2. Fechas.** Se muestran en formato ISO (`2026-12-02`) en cheques, historial del chofer, comprobantes, service, facturas y respuestas de la IA. Crear un helper `formatFecha()` y usar `dd/mm/aaaa` en todo el prototipo.

**A3. Tildes y flechas en la vista del Chofer.** Corregir "Proximos" → "Próximos", "Liquidacion" → "Liquidación", "Cerrar sesion" → "Cerrar sesión", "TELEFONO" → "TELÉFONO". Los viajes semilla #087, #082, #077, #074, #069, #064 y #110 usan `->`: reemplazar por `→`.

**A4. Barra superior del Administrador.** Siempre dice "Inicio / Resumen". Debe cambiar según la pantalla: "Panel Gerencial", "Gestión de Viajes / Listado Operativo", "Centro de Alertas Proactivas (Agente IA)", "Gestión de Mantenimiento", "Administración / Cartera de Cheques", "Administración / Liquidaciones y Pagos", "Administración / Cuentas Corrientes".

**A5. Fechas semilla relativas a hoy.** Los datos usan fechas fijas (ej. cheque #4521 vence 2026-12-02). Si la demo se presenta otro día, cambian las alertas, los "vence en 2 días" y las facturas vencidas. Generar las fechas semilla a partir de la fecha actual (cheque #4521 = hoy + 2 días; factura F-095 = vencida hace unos días; etc.) y reconstruirlas en `reiniciarDemo()`.

**A6. Identificadores de viaje.** Hay mezcla de `V-098` y `#098`. Mostrar siempre `#098` al usuario (el id interno puede seguir siendo `V-098`). El nuevo viaje salta a `#111`: debe tomar el siguiente número real al máximo existente.

**A7. Kilómetros de service.**
- Formato con separador de miles: `1.000 km`, no `1000 km`.
- Vencido siempre como "Vencido (por 200 km)", nunca `-200 km` (pasa en la IA).
- El dashboard dice "Próximos a service: 3" pero Mantenimiento dice 2 próximos + 1 vencido. Unificar el criterio: el dashboard debe mostrar la misma cifra que Mantenimiento (o rotularlo "Requieren service").

**A8. Validación de tarifa.** Con tarifa 0 o negativa el formulario no guarda pero no muestra ningún mensaje. Mostrar el error inline: "La tarifa acordada debe ser mayor a cero."

**A9. Finalizar viaje.** El campo "Fecha y hora" arranca vacío y es obligatorio. Precargarlo con la fecha y hora actuales.

## Bloque B — Funcionalidad que pide la documentación y todavía falta

**B1. Resultado del cierre y detalle del IEV.** Hoy, al finalizar, solo aparece un toast, y en el listado un "IEV: 32" chico. Falta mostrar el detalle (la documentación lo exige). Tras confirmar el cierre abrir un modal "Resultado del viaje" con: IEV (0–100), clasificación (usar `clasificarIev`, que existe en el store y no se usa en ninguna pantalla), componentes de consumo y de distancia con su penalización, rentabilidad real, monto de liquidación pendiente y vencimiento de la factura. Hacer clicable el "IEV calculado" del listado y del dashboard para abrir el mismo modal.

**B2. Cheques (CUU 2.1 y 2.2).**
- "Gestionar" debe ofrecer solo la acción que corresponde al tipo: recibido → "Marcar cobrado"; emitido → "Marcar pagado". Hoy ofrece ambas siempre.
- Agregar "Registrar rechazo" con motivo obligatorio (`rechazarCheque` ya existe en el store y no tiene botón).
- "Nuevo cheque": el cliente/proveedor debe ser un select (clientes si es recibido, proveedores si es emitido), no texto libre.
- Tabla: mostrar "(2 días)" junto al vencimiento y resaltar en rojo los de ≤ 7 días.
- KPIs: mostrar el monto total en cartera y el monto de los que vencen en 7 días, no solo la cantidad.

**B3. Dashboard.** Hoy se perdieron elementos del Figma y no hay ningún gráfico (la cátedra exige herramientas de decisión con indicadores y gráficos). Restaurar: KPI "Rentabilidad promedio", gráfico de barras "Rentabilidad promedio por unidad ($)" (barra roja si es negativa), panel "Alertas críticas del sistema" (las 2 más urgentes, derivadas del store), filtro "Últimos 30 días", y en la tabla de últimos viajes finalizados las columnas Ruta, Camión, Rentabilidad e IEV. Todo calculado desde el store.

**B4. Cuentas corrientes en dos niveles (como el Figma).** Nivel 1: KPIs "Saldo total por cobrar" y "Facturas vencidas (+30d)", y tabla por cliente (Saldo total, Vencido, Estado Al día/Moroso, botón "Ver facturas"). Nivel 2: "← Volver a Cuentas Corrientes" + tabla de facturas del cliente (Nro. viaje, Ruta, Emisión/Vencimiento, Monto, Estado, "Reg. cobro"). Hoy es una sola tabla con las facturas adentro.

**B5. Alertas más informativas.** Hoy el texto es genérico ("Revisar mantenimiento de la unidad"). Incluir los datos: patente y km restantes (o "vencido por X km"), ruta e IEV del viaje, número y monto del cheque. Los botones deben navegar a la pantalla correspondiente y tener un color acorde al nivel (hoy una informativa tiene botón rojo).

**B6. Comprobantes: lectura y datos.**
- En "Ver comprobantes" se ven códigos crudos ("ticket_gasoil", "PROV-3", "$ 0"). Mostrar etiquetas legibles (Ticket de gasoil, Factura recibida, Peaje), el nombre del proveedor, el monto real y el estado con su badge.
- El OCR simulado devuelve siempre el mismo ticket (YPF, $45.800): rotar entre 3 o 4 tickets ficticios distintos.

**B7. Vista del Chofer (solo lectura).**
- Historial: agregar filtro por período (30 días / 90 días / todo). Hoy los 3 viajes aparecen como "Pendiente"; mostrar una mezcla coherente de pagadas y pendientes, derivada de las liquidaciones del store.
- Agregar un resumen de saldo arriba del historial ("Pagado: $X · Pendiente de cobro: $Y"), porque la documentación dice que el Chofer consulta pagos y saldo.
- La tarjeta del viaje en curso debe mostrar cliente, origen y destino, camión y el tiempo estimado de viaje (ida). Sin botones de acción.

**B8. Agente IA.** "¿Cuál es el camión con mejor IEV?" responde con un viaje. Calcular el IEV promedio por camión y responder con el camión. Usar `formatFecha` y los formatos de km de A7.

## Bloque C — Limpieza de código (para que sea defendible)

**C1. Eventos.** `app.js` tiene ~20 `document.addEventListener` (varios duplicados) y bloques viejos con `prompt()` que ya no se ejecutan (aprox. líneas 44–70). Reemplazar por un único router de eventos (`click`, `submit`, `input`) que despache por `data-action` a funciones con nombre, y borrar todo el código muerto.

**C2. Markup muerto.** La barra superior del Administrador tiene dos bloques de perfil: `.admin-profile` (oculto, sobra) y `.top-profile`. Dejar uno solo.

**C3. Estructura (Tarea 0 pendiente).** Partir `app.js` y `roles/administrador/index.js` en archivos por pantalla y por modal (`roles/administrador/viajes.js`, `cheques.js`, `flota.js`, `modales/*.js`, etc.) y reformatear: hay líneas de 1.000 a 2.000 caracteres.

**C4. Tests.** Ampliar `tests/store.test.js`: IEV en los límites (39 y 40, piso 0, sin desvío = 100), liquidación, alertas (IEV < 40, cheque ≤ 7 días, service ≤ 1.000 km), bloqueo de finalizar con comprobantes sin validar, tarifa ≤ 0 rechazada, y `reiniciarDemo()` restaura el dataset.

**C5. Publicación.** Publicar en GitHub Pages (rutas relativas) y agregar el enlace al README. Verificar el guion de 5 minutos completo sin errores de consola.

## Fuera de alcance (no tocar)
- Integración con Google Maps: no figura en la documentación. Si se quiere mostrar, que sea solo mención como mejora futura.
- Choferes y movimientos, reportes por período, parámetros del sistema: sin wireframe.
