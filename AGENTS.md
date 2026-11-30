# AGENTS.md — Prototipo interactivo "Transporte JP Zampa"

## Qué es esto
Prototipo navegable SOLO para demo (sin backend, sin DB). JavaScript vanilla con ES modules, se corre con `npm start` (http://localhost:5173). No es el sistema final (el final es Angular + NestJS + MySQL). No agregues frameworks, bundlers ni dependencias.

Fuente de verdad, en este orden: `docs/documentacion.pdf` (última entrega) > diseño de Figma > código existente.
Los textos, nombres y datos visibles tienen que coincidir con la documentación. Si algo no está en la documentación, no lo inventes: dejalo fuera o marcalo con un comentario `// SUPUESTO DE PROTOTIPO`.

## Reglas generales de trabajo
- Una tarea por vez. Al terminar cada una: verificá con `npm start` que no haya errores en consola y hacé un commit con mensaje claro.
- Todos los datos salen de `data/store.js`. Prohibido hardcodear cifras, alertas o filas de tablas dentro del HTML de las pantallas.
- Código legible: nada de líneas de 1.000 caracteres; una pantalla por archivo; funciones chicas.
- Todo el texto con codificación UTF-8 correcta (hoy hay texto roto tipo "MenÃº", "RevisÃ¡").
- Terminología: viaje (no "recorrido"), camión (no "vehículo"), comprobante, liquidación, cheque.

## Roles (la documentación define SOLO 2)
**Administrador** (usuario demo: Juan Pablo Zampa, `juan.zampa@jpzampa.com`). Hace todo: registra, inicia, finaliza y cancela viajes; carga y valida comprobantes (OCR); administra cheques, liquidaciones y cuentas corrientes; mantenimiento de flota; alertas; agente IA; dashboard.

**Chofer** (usuario demo: Carlos Gómez, legajo `1042`). SOLO CONSULTA: ve sus viajes, historial, liquidaciones/pagos, su perfil y notificaciones informativas. NO inicia viajes, NO carga comprobantes, NO confirma nada, NO reporta incidentes, NO usa checklist, NO usa el agente IA.

**Login:** sin selector de rol. Un único formulario: si el usuario ingresado es un número (legajo) entra como Chofer; si es un email entra como Administrador. Mantener "¿Olvidaste tu contraseña? Contactá al administrador" y "Acceso restringido a personal autorizado". Nunca "Registrarse". Contraseña demo: `jpzampa2026`. Credenciales inválidas → mensaje de error.

## Estados y enumeraciones (nombres exactos del diccionario de datos)
- Viaje: `planificado → en_curso → finalizado → liquidado`; `cancelado` solo desde planificado o en_curso, con `motivoCancelacion` obligatorio.
- Comprobante: `pendiente | validado | rechazado`. Tipo: `ticket_gasoil | factura_recibida | peaje | otro`.
- Cheque: tipo `recibido | emitido`; estado `en_cartera | cobrado | pagado | rechazado` (rechazado con motivo).
- Liquidación: `pendiente | pagada`. Factura: `pendiente | cobrada | vencida` (vencida se calcula por fecha; solo "cobrada" se persiste).

## Reglas de negocio (implementar como funciones puras en `data/store.js` o `data/reglas.js`)
1. **tarifaAcordada > 0**, si no: error visible y no se guarda el viaje.
2. **Consumo estimado** del viaje = `distanciaEstimadaKm × consumoPromedioLtsKm` del camión.
3. **IEV** = `max(0, 100 − max(0, (consReal − consEst)/consEst × 50) − max(0, (distReal − distEst)/distEst × 50))`, redondeado y acotado a 0–100. Clasificación: ≥80 Favorable; 60–79 Aceptable; 40–59 Requiere revisión; <40 Crítico. Solo existe para viajes finalizados/liquidados. Mostrar el detalle de los dos componentes (consumo y distancia) y la clasificación.
4. **Liquidación al chofer** = `tarifaAcordada / 1,21 × 0,20` (neto sin IVA × 20%). Se crea en estado `pendiente` al finalizar el viaje.
5. **Finalizar viaje**: solo si el viaje está `en_curso` y TODOS sus comprobantes están `validado` (si no, bloquear y explicar por qué). Al finalizar: estado `finalizado`, calcula IEV, rentabilidad real, liquidación pendiente, factura con `fechaVencimientoFactura`, y suma `distanciaReal` al `kmActual` del camión. `consumoReal` e `iev` no existen antes de finalizar.
6. **Rentabilidad** (SUPUESTO DE PROTOTIPO, no definido en el informe): real = tarifa neta sin IVA − comprobantes validados del viaje − montoLiquidado. Proyectada (en el alta) = tarifa neta − consumo estimado × `PRECIO_GASOIL_LT` (constante en el store).
7. **Service**: `kmRestantes = (kmUltimoService + intervaloKmService) − kmActual` (derivado, no se guarda). `≤ 1000` → alerta Preventiva; `< 0` → "Vencido (por X km)".
8. **Alertas** (derivadas de los datos, nunca hardcodeadas). Niveles: Urgente / Preventiva (la documentación la llama "Prioritario") / Informativa.
   - Urgente: viaje finalizado con IEV < 40 ("Desvío crítico en IEV"); comprobante rechazado por OCR; cheque en cartera con vencimiento ≤ 7 días.
   - Preventiva: camión con `kmRestantes ≤ 1000` o vencido.
   - Informativa: asignación de viaje (esta va a las notificaciones del Chofer).
9. **Cheques en cartera** con vencimiento ≤ 7 días: resaltados en rojo y contados en "A vencer (próximos 7 días)" y en el KPI "Cheques a vencer (7d)" del dashboard.
10. **Cuenta corriente por cliente**: "Moroso" si tiene al menos 1 factura vencida; si no, "Al día" (derivado, no se guarda).
11. **Proveedor por CUIT**: si el CUIT de un comprobante no existe en proveedores, se crea automáticamente.
12. Un comprobante se asocia a un viaje (gasto del flete) o a un camión (service), nunca a ambos.

## Datos semilla (UN solo dataset coherente; las pantallas se derivan de él)
- Choferes: 1042 Carlos Gómez (camión AB123CD, DNI 38.452.190, licencia ARG-38452190-B, tel. +54 9 341 582-9011); 1051 Martín Pérez (EF456GH); 1067 Esteban Silva (IJ789KL); 1033 Lucas Ramírez.
- Camiones: AB123CD Scania R450, kmActual 298.500, restan 1.500 km. EF456GH Volvo FH420, kmActual 345.200, service vencido por 200 km. IJ789KL Mercedes Axor, kmActual 212.000, restan 450 km. (Definir kmUltimoService e intervaloKmService para que den esos valores.)
- Clientes: ACA Timbúes, Bunge Argentina, Vicentín S.A.I.C. Proveedores: YPF Autopista (CUIT 30-54668997-9), Taller Mecánico San Antón.
- Viajes: #104 planificado Rosario → Timbúes (Gómez, AB123CD); #103 planificado P. Gral. San Martín → San Lorenzo (Gómez, Bunge); #102 en_curso Rosario → Puerto San Martín (Gómez, AB123CD, ACA Timbúes); #098 finalizado Casilda → Rosario (Silva, IJ789KL) con IEV bajo (<40) para disparar la alerta urgente; #095 y #091 liquidados; algunos finalizados con IEV 94 y 87.
- Cheques: #4521 recibido ACA Timbúes $450.000 vence en 2 días; #4523 emitido Taller Mecánico San Antón $320.000; #4525 recibido Bunge Argentina $750.000; #4532 recibido Vicentín $1.250.000.
- Liquidaciones y facturas (Bunge, ACA, Vicentín, con alguna vencida) coherentes con los viajes. Mostrar los totales de los KPI calculados, no escritos a mano.
- Si una pantalla del Figma contradice al dataset (ej. un camión distinto en una alerta), gana el dataset y el texto se genera desde los datos.

---

# TAREAS (ejecutar de a una, en orden)

## Tarea 0 — Limpieza y base
- Pasar los PDFs a `docs/` y actualizar el README. Corregir toda la codificación rota y eliminar código muerto (la rama inalcanzable de `renderAdminNavigation`, `renderChecklistPage`, el checklist, el modal de incidente y todo lo que quedó del prototipo viejo).
- Partir `roles/administrador/index.js` en un archivo por pantalla dentro de `roles/administrador/` y reformatear el código.
- La fecha de cabecera del Chofer está fija ("Viernes 27 de noviembre"): generarla con `Intl.DateTimeFormat('es-AR')`.
- Eliminar la pantalla de selección de rol y dejar el login único con detección de rol (ver sección Roles).

## Tarea 1 — Store y reglas de negocio
Rehacer `data/store.js` con las entidades del diccionario (viajes, camiones, choferes, clientes, proveedores, comprobantes, cheques, facturas, liquidaciones, notificaciones), el dataset semilla y las reglas 1–12 como funciones puras. Mutaciones: `registrarViaje`, `iniciarViaje`, `cargarComprobante`, `validarComprobante`, `finalizarViaje`, `cancelarViaje(motivo)`, `registrarPagoLiquidacion`, `registrarCheque`, `confirmarCheque` (cobrado/pagado), `rechazarCheque(motivo)`, `registrarService`, `registrarCobroFactura`, más `reiniciarDemo()`. Todo en memoria. Agregar tests simples (`node --test`) para IEV, liquidación, km de service, estado de factura y estado de cuenta.

## Tarea 2 — Navegación del Administrador, Dashboard y Alertas
Sidebar único: Dashboard (KPIs / IEV), Gestión de viajes, Alertas, Mantenimiento de Flota, Cartera de cheques, Liquidaciones, Cuentas corrientes. Dashboard con KPIs y tabla "Últimos viajes finalizados" calculados desde el store; botón "Ver todos" navega. Centro de Alertas Proactivas con filtros y contadores reales; los botones de cada alerta (Ver detalle / Auditar / Ver taller) navegan a la pantalla correspondiente. Menú de perfil con "Cerrar sesión" (ya existe, mantenerlo).

## Tarea 3 — Gestión de viajes (CUU 1.1, 1.3, 1.5)
- Listado con acciones según estado: planificado → Iniciar y Cancelar; en_curso → Cargar comprobante, Finalizar y Cancelar; finalizado → ver detalle del IEV; liquidado → solo lectura.
- Nuevo viaje: selects de camión, chofer y cliente tomados del store; validar tarifa > 0; mostrar en vivo la "Estimación inteligente" (consumo estimado y rentabilidad proyectada); al guardar, aparece en el listado y el chofer recibe una notificación informativa.
- Finalizar viaje: pantalla como en Figma ("Datos de cierre y rendición"), con valores reales precargados e iguales a los estimados y editables (así se puede forzar un desvío y ver caer el IEV). Si hay comprobantes sin validar, bloquear con mensaje. Al confirmar: mostrar IEV, clasificación, detalle de componentes, rentabilidad real y liquidación pendiente; si IEV < 40, aparece la alerta urgente.
- Cancelar: modal con motivo obligatorio.

## Tarea 4 — Comprobantes con OCR simulado (CUU 1.2)
Desde un viaje en_curso, el Administrador abre "Cargar comprobante": "Tomar foto" simulada, el "OCR" devuelve datos ficticios (proveedor + CUIT, tipo, fecha, monto) con el estilo de la pantalla del Figma. Camino feliz: revisa y confirma → `validado`. Camino alternativo: botón "Simular fallo de lectura" → `rechazado`, alerta urgente, y formulario manual para completar los datos → `validado`. Crear el proveedor por CUIT si no existe. Mostrar los comprobantes dentro del detalle del viaje.

## Tarea 5 — Finanzas (CUU 2.1, 2.2, 1.4, 4.1)
- Cartera de cheques: KPI "Cheques en cartera" y "A vencer (próximos 7 días)", tabla de activos con vencimiento en rojo si ≤ 7 días, "+ Nuevo cheque" (validar que sea cliente si es recibido y proveedor si es emitido), "Gestionar" → cobrado/pagado o rechazado con motivo.
- Liquidaciones y Pagos: tabla de liquidaciones; "Registrar pago" → liquidación `pagada` y viaje `liquidado`.
- Cuentas corrientes: saldo total por cobrar, facturas vencidas, estado por cliente (Al día/Moroso derivado), "Ver facturas" por cliente con "Reg. cobro" → factura `cobrada`.

## Tarea 6 — Mantenimiento de flota (CUU 3.1)
Tabla y KPIs (Total flota, Próximos a service, Vencidos) calculados desde el store. "Reg. Service": modal con proveedor/CUIT, monto y fecha; actualiza `fechaUltimoService` y `kmUltimoService` y deja el comprobante asociado al camión. "Ver historial": lista de services del camión.

## Tarea 7 — Vista del Chofer (solo lectura)
Barra inferior: Viajes, Historial, Perfil. Viajes: viaje en curso y próximos asignados, SIN botones de acción. Historial: viajes finalizados con su liquidación (pagada/pendiente) y un filtro por período. Perfil: legajo, DNI, licencia, teléfono y cerrar sesión. Campanita de Notificaciones informativas (nueva asignación de viaje, liquidación pagada), derivadas del store. Quitar el FAB de IA, "Iniciar viaje", "Cargar gasto", el checklist y el reporte de incidentes. Mantener el ancho tipo celular en escritorio.

## Tarea 8 — Agente IA (solo Administrador)
El botón flotante abre el chat. Saludo proactivo con el cheque que vence primero ("Tenés 1 cheque a vencer en 2 días (#4521 por $450.000). ¿Querés gestionarlo?") con un botón que navega a Cartera de cheques. Respuestas por palabra clave que leen del store: camión con mejor IEV, cheques que vencen, camiones por vencer de service, viajes en curso, clientes morosos, resumen de alertas. Si no entiende, responde con ejemplos de lo que puede consultar. Sin API real.

## Tarea 9 — Pulido para la demo
Botón "Reiniciar demo". Toasts coherentes. README con credenciales demo y un guion de demo de 5 minutos (login Administrador → alta de viaje → iniciar → cargar comprobante con OCR → finalizar y ver IEV → alerta → registrar pago → login Chofer y ver el viaje). Verificar el flujo completo sin errores de consola. Dejarlo publicable en GitHub Pages (rutas relativas).

## Fuera de alcance del prototipo (sin wireframe)
Choferes y movimientos, reportes por período y parámetros del sistema. Si sobra tiempo, solo como pantallas estáticas.
