export const PRECIO_GASOIL_LT = 1_250;
const IVA = 1.21;

const seed = {
  choferes: [
    { id: 'CH-1042', legajo: '1042', nombre: 'Carlos Gómez', camion: 'AB123CD', dni: '38.452.190', licencia: 'ARG-38452190-B', telefono: '+54 9 341 582-9011' },
    { id: 'CH-1051', legajo: '1051', nombre: 'Martín Pérez', camion: 'EF456GH' },
    { id: 'CH-1067', legajo: '1067', nombre: 'Esteban Silva', camion: 'IJ789KL' },
    { id: 'CH-1033', legajo: '1033', nombre: 'Lucas Ramírez', camion: null },
  ],
  camiones: [
    { patente: 'AB123CD', modelo: 'Scania R450', kmActual: 298500, kilometraje: 298500, kmUltimoService: 288500, intervaloKmService: 11000, consumoPromedioLtsKm: 0.32, estado: 'En ruta' },
    { patente: 'EF456GH', modelo: 'Volvo FH420', kmActual: 345200, kilometraje: 345200, kmUltimoService: 335000, intervaloKmService: 10000, consumoPromedioLtsKm: 0.34, estado: 'Disponible' },
    { patente: 'IJ789KL', modelo: 'Mercedes Axor', kmActual: 212000, kilometraje: 212000, kmUltimoService: 201550, intervaloKmService: 10500, consumoPromedioLtsKm: 0.31, estado: 'Disponible' },
  ],
  clientes: [{ id: 'CLI-1', nombre: 'ACA Timbúes' }, { id: 'CLI-2', nombre: 'Bunge Argentina' }, { id: 'CLI-3', nombre: 'Vicentín S.A.I.C.' }],
  proveedores: [{ id: 'PROV-1', nombre: 'YPF Autopista', cuit: '30-54668997-9' }, { id: 'PROV-2', nombre: 'Taller Mecánico San Antón', cuit: null }],
  viajes: [
    { id: 'V-104', numero: '104', origen: 'Rosario', destino: 'Timbúes', ruta: 'Rosario → Timbúes', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'ACA Timbúes', tarifaAcordada: 850000, distanciaEstimadaKm: 65, estado: 'planificado', fecha: '2026-11-30', comprobanteIds: [] },
    { id: 'V-103', numero: '103', origen: 'P. Gral. San Martín', destino: 'San Lorenzo', ruta: 'P. Gral. San Martín → San Lorenzo', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'Bunge Argentina', tarifaAcordada: 720000, distanciaEstimadaKm: 48, estado: 'planificado', fecha: '2026-12-01', comprobanteIds: [] },
    { id: 'V-102', numero: '102', origen: 'Rosario', destino: 'Puerto San Martín', ruta: 'Rosario → Puerto San Martín', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'ACA Timbúes', tarifaAcordada: 800000, distanciaEstimadaKm: 70, estado: 'en_curso', fecha: '2026-11-27', comprobanteIds: [] },
    { id: 'V-098', numero: '098', origen: 'Casilda', destino: 'Rosario', ruta: 'Casilda → Rosario', chofer: 'Esteban Silva', camion: 'IJ789KL', cliente: 'Vicentín S.A.I.C.', tarifaAcordada: 640000, distanciaEstimadaKm: 100, consumoEstimado: 28, consumoReal: 42, distanciaReal: 150, estado: 'finalizado', fecha: '2026-11-20', iev: 32, rentabilidad: -18400, comprobanteIds: [] },
    { id: 'V-095', numero: '095', origen: 'Rosario', destino: 'Timbúes', ruta: 'Rosario → Timbúes', chofer: 'Martín Pérez', camion: 'EF456GH', cliente: 'Bunge Argentina', tarifaAcordada: 780000, distanciaEstimadaKm: 65, consumoEstimado: 22, consumoReal: 22, distanciaReal: 65, estado: 'liquidado', fecha: '2026-11-18', iev: 94, rentabilidad: 310000, liquidacionEstado: 'pagada', comprobanteIds: [] },
    { id: 'V-091', numero: '091', origen: 'Venado Tuerto', destino: 'San Nicolás', ruta: 'Venado Tuerto → San Nicolás', chofer: 'Lucas Ramírez', camion: 'AB123CD', cliente: 'Vicentín S.A.I.C.', tarifaAcordada: 900000, distanciaEstimadaKm: 210, consumoEstimado: 67, consumoReal: 70, distanciaReal: 215, estado: 'liquidado', fecha: '2026-11-12', iev: 87, rentabilidad: 365000, liquidacionEstado: 'pagada', comprobanteIds: [] },
  ],
  comprobantes: [],
  cheques: [
    { numero: '#4521', tipo: 'recibido', clienteProveedor: 'ACA Timbúes', monto: 450000, fechaVencimiento: '2026-12-02', estado: 'en_cartera' },
    { numero: '#4523', tipo: 'emitido', clienteProveedor: 'Taller Mecánico San Antón', monto: 320000, fechaVencimiento: '2026-12-20', estado: 'en_cartera' },
    { numero: '#4525', tipo: 'recibido', clienteProveedor: 'Bunge Argentina', monto: 750000, fechaVencimiento: '2027-01-15', estado: 'en_cartera' },
    { numero: '#4532', tipo: 'recibido', clienteProveedor: 'Vicentín S.A.I.C.', monto: 1250000, fechaVencimiento: '2027-02-10', estado: 'en_cartera' },
  ],
  facturas: [
    { id: 'F-095', cliente: 'Bunge Argentina', viajeId: 'V-095', monto: 780000, fechaVencimiento: '2026-11-25', estado: 'vencida' },
    { id: 'F-091', cliente: 'Vicentín S.A.I.C.', viajeId: 'V-091', monto: 900000, fechaVencimiento: '2026-12-20', estado: 'pendiente' },
  ],
  liquidaciones: [
    { id: 'L-095', viajeId: 'V-095', chofer: 'Martín Pérez', monto: 128926, estado: 'pagada' },
    { id: 'L-091', viajeId: 'V-091', chofer: 'Lucas Ramírez', monto: 148760, estado: 'pagada' },
  ],
  services: [],
  notificaciones: [{ id: 'N-102', tipo: 'asignacion_viaje', viajeId: 'V-102', chofer: 'Carlos Gómez', leida: false }],
};

seed.viajes.push(
  { id: 'V-087', numero: '087', origen: 'Rosario', destino: 'San Lorenzo', ruta: 'Rosario -> San Lorenzo', chofer: 'Martín Pérez', camion: 'EF456GH', cliente: 'Bunge Argentina', tarifaAcordada: 680000, distanciaEstimadaKm: 52, consumoEstimado: 17.68, consumoReal: 18.1, distanciaReal: 53, estado: 'finalizado', fecha: '2026-11-08', iev: 96, rentabilidad: 280000, liquidacionEstado: 'pendiente', montoLiquidado: 112397, comprobanteIds: [] },
  { id: 'V-082', numero: '082', origen: 'Timbúes', destino: 'Rosario', ruta: 'Timbúes -> Rosario', chofer: 'Esteban Silva', camion: 'IJ789KL', cliente: 'ACA Timbúes', tarifaAcordada: 590000, distanciaEstimadaKm: 65, consumoEstimado: 20.15, consumoReal: 21, distanciaReal: 66, estado: 'finalizado', fecha: '2026-11-04', iev: 95, rentabilidad: 240000, liquidacionEstado: 'pagada', montoLiquidado: 97603, comprobanteIds: [] },
  { id: 'V-077', numero: '077', origen: 'Rosario', destino: 'Timbúes', ruta: 'Rosario -> Timbúes', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'ACA Timbúes', tarifaAcordada: 830000, distanciaEstimadaKm: 65, estado: 'planificado', fecha: '2026-12-02', comprobanteIds: [] },
);
seed.comprobantes.push(
  { id: 'C-098-1', viajeId: 'V-098', estado: 'validado', tipo: 'ticket_gasoil', fecha: '2026-11-20', monto: 68500, proveedorId: 'PROV-1' },
  { id: 'C-095-1', viajeId: 'V-095', estado: 'validado', tipo: 'factura_recibida', fecha: '2026-11-18', monto: 72000, proveedorId: 'PROV-1' },
  { id: 'C-091-1', viajeId: 'V-091', estado: 'validado', tipo: 'peaje', fecha: '2026-11-12', monto: 18500, proveedorId: 'PROV-1' },
);
seed.facturas.push(
  { id: 'F-087', cliente: 'Bunge Argentina', viajeId: 'V-087', monto: 680000, fechaVencimiento: '2026-12-08', estado: 'pendiente' },
  { id: 'F-082', cliente: 'ACA Timbúes', viajeId: 'V-082', monto: 590000, fechaVencimiento: '2026-11-28', estado: 'cobrada' },
);
seed.liquidaciones.push(
  { id: 'L-087', viajeId: 'V-087', chofer: 'Martín Pérez', monto: 112397, estado: 'pendiente' },
  { id: 'L-082', viajeId: 'V-082', chofer: 'Esteban Silva', monto: 97603, estado: 'pagada' },
  { id: 'L-064', viajeId: 'V-064', chofer: 'Carlos Gómez', monto: 114050, estado: 'pagada' },
);
seed.viajes.push(
  { id: 'V-074', numero: '074', origen: 'Rosario', destino: 'Timbúes', ruta: 'Rosario -> Timbúes', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'ACA Timbúes', tarifaAcordada: 810000, distanciaEstimadaKm: 65, consumoEstimado: 20.8, consumoReal: 21.2, distanciaReal: 66, estado: 'finalizado', fecha: '2026-10-30', iev: 96, rentabilidad: 285000, liquidacionEstado: 'pagada', montoLiquidado: 133884, comprobanteIds: [] },
  { id: 'V-069', numero: '069', origen: 'Puerto San Martín', destino: 'Rosario', ruta: 'Puerto San Martín -> Rosario', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'Bunge Argentina', tarifaAcordada: 760000, distanciaEstimadaKm: 70, consumoEstimado: 22.4, consumoReal: 23, distanciaReal: 71, estado: 'finalizado', fecha: '2026-10-22', iev: 94, rentabilidad: 260000, liquidacionEstado: 'pagada', montoLiquidado: 125620, comprobanteIds: [] },
  { id: 'V-064', numero: '064', origen: 'Timbúes', destino: 'San Lorenzo', ruta: 'Timbúes -> San Lorenzo', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'ACA Timbúes', tarifaAcordada: 690000, distanciaEstimadaKm: 48, consumoEstimado: 15.36, consumoReal: 16, distanciaReal: 49, estado: 'finalizado', fecha: '2026-10-15', iev: 92, rentabilidad: 230000, liquidacionEstado: 'pendiente', montoLiquidado: 114050, comprobanteIds: [] },
  { id: 'V-110', numero: '110', origen: 'Rosario', destino: 'Puerto San Martín', ruta: 'Rosario -> Puerto San Martín', chofer: 'Carlos Gómez', camion: 'AB123CD', cliente: 'ACA Timbúes', tarifaAcordada: 820000, distanciaEstimadaKm: 70, estado: 'en_curso', fecha: '2026-12-01', comprobanteIds: [] },
);
seed.viajes.push({ id: 'V-111', numero: '111', origen: 'Rosario', destino: 'Timbúes', ruta: 'Rosario → Timbúes', chofer: 'Martín Pérez', camion: 'EF456GH', cliente: 'Bunge Argentina', tarifaAcordada: 790000, distanciaEstimadaKm: 65, consumoEstimado: 22.1, consumoReal: 22.4, distanciaReal: 65, estado: 'finalizado', fecha: '2026-12-03', iev: 94, rentabilidad: 295000, liquidacionEstado: 'pendiente', montoLiquidado: 130165, comprobanteIds: [] });
seed.liquidaciones.push({ id: 'L-111', viajeId: 'V-111', chofer: 'Martín Pérez', monto: 130165, estado: 'pendiente' });
seed.liquidaciones.find(item => item.id === 'L-087').estado = 'pagada';
seed.services.push(
  { id: 'S-1', camion: 'AB123CD', proveedor: 'Taller Mecánico San Antón', cuit: '30-00000000-1', monto: 185000, fecha: '2026-09-10', km: 288500 },
  { id: 'S-2', camion: 'EF456GH', proveedor: 'Taller Mecánico San Antón', cuit: '30-00000000-1', monto: 220000, fecha: '2026-08-22', km: 335000 },
);

const isoDate = (offset) => { const date = new Date(); date.setDate(date.getDate() + offset); return date.toISOString().slice(0, 10); };
const normalizeSeedDates = () => {
  const tripOffsets = { 'V-104': -1, 'V-103': 0, 'V-102': 0, 'V-098': -10, 'V-095': -15, 'V-091': -20, 'V-087': -25, 'V-082': -30, 'V-077': 1, 'V-074': -35, 'V-069': -42, 'V-064': -49, 'V-110': 0 };
  seed.viajes.forEach(viaje => { if (tripOffsets[viaje.id] != null) viaje.fecha = isoDate(tripOffsets[viaje.id]); });
  seed.cheques.forEach((cheque, index) => { cheque.fechaVencimiento = isoDate(index === 0 ? 2 : index === 1 ? 20 : index === 2 ? 45 : 70); });
  seed.facturas.forEach(factura => { factura.fechaVencimiento = factura.id === 'F-095' ? isoDate(-5) : factura.id === 'F-082' ? isoDate(-2) : isoDate(20); });
  seed.comprobantes.forEach(comprobante => { const viaje = seed.viajes.find(item => item.id === comprobante.viajeId); comprobante.fecha = viaje?.fecha || isoDate(-1); });
  seed.services.forEach((service, index) => { service.fecha = isoDate(-(60 + index * 35)); });
};
normalizeSeedDates();
seed.viajes.forEach(viaje => { viaje.ruta = viaje.ruta.replaceAll('->', '→'); });

export const store = structuredClone(seed);

export function formatFecha(value) { if (!value) return 'Fecha no disponible'; const date = new Date(`${String(value).slice(0, 10)}T12:00:00`); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('es-AR').format(date); }
export function formatKm(value) { return `${Math.abs(Number(value) || 0).toLocaleString('es-AR')} km`; }
export function displayTripId(value) { const number = String(value || '').replace(/^V-/, '').replace(/^#/, ''); return number ? `#${number}` : value; }
export function calendarDaysUntil(value, today = new Date()) { const target = new Date(`${String(value).slice(0, 10)}T00:00:00`); const base = new Date(today); base.setHours(0, 0, 0, 0); return Math.round((target - base) / 86400000); }

export function consumoEstimado(viaje) { const camion = findCamion(viaje.camion); return Number((viaje.distanciaEstimadaKm * camion.consumoPromedioLtsKm).toFixed(2)); }
export function calcularIev(consumoReal, consumoEst, distanciaReal, distanciaEst) { const consumo = Math.max(0, (consumoReal - consumoEst) / consumoEst * 50); const distancia = Math.max(0, (distanciaReal - distanciaEst) / distanciaEst * 50); return Math.max(0, Math.min(100, Math.round(100 - consumo - distancia))); }
export function clasificarIev(iev) { return iev >= 80 ? 'Favorable' : iev >= 60 ? 'Aceptable' : iev >= 40 ? 'Requiere revisión' : 'Crítico'; }
export function calcularLiquidacion(tarifa) { return Number((tarifa / IVA * 0.20).toFixed(2)); }
export function tarifaNeta(tarifa) { return Number((tarifa / IVA).toFixed(2)); }
export function calcularRentabilidadProyectada(viaje) { return tarifaNeta(viaje.tarifaAcordada) - consumoEstimado(viaje) * PRECIO_GASOIL_LT; }
export function calcularRentabilidadReal(viaje) { const gastos = store.comprobantes.filter(c => c.viajeId === viaje.id && c.estado === 'validado').reduce((sum, c) => sum + c.monto, 0); return tarifaNeta(viaje.tarifaAcordada) - gastos - calcularLiquidacion(viaje.tarifaAcordada); }
export function kmRestantes(camion) { return camion.kmUltimoService + camion.intervaloKmService - camion.kmActual; }
export function serviceProximo(camion) { return kmRestantes(camion) <= 1000; }
export function estadoFactura(factura, hoy = new Date()) { if (factura.estado === 'cobrada') return 'cobrada'; return new Date(`${factura.fechaVencimiento}T23:59:59`) < hoy ? 'vencida' : 'pendiente'; }
export function estadoCuenta(cliente) { return store.facturas.some(f => f.cliente === cliente && estadoFactura(f) === 'vencida') ? 'Moroso' : 'Al día'; }

export function findViaje(id) { return store.viajes.find(v => v.id === id); }
export function findCamion(patente) { return store.camiones.find(c => c.patente === patente); }
export function addViaje(datos) { if (!(Number(datos.tarifa) > 0)) throw new Error('La tarifa acordada debe ser mayor a cero.'); const numero = String(Math.max(...store.viajes.map(v => Number(v.numero))) + 1).padStart(3, '0'); const viaje = { id: `V-${numero}`, numero, estado: 'planificado', comprobanteIds: [], tarifaAcordada: Number(datos.tarifa), distanciaEstimadaKm: Number(datos.distancia), ...datos }; viaje.rentabilidadProyectada = calcularRentabilidadProyectada(viaje); store.viajes.unshift(viaje); store.notificaciones.push({ id: `N-${Date.now()}`, tipo: 'asignacion_viaje', viajeId: viaje.id, chofer: viaje.chofer, leida: false }); return viaje; }
export function iniciarViaje(id) { const viaje = findViaje(id); if (!viaje || viaje.estado !== 'planificado') throw new Error('Solo se puede iniciar un viaje planificado.'); viaje.estado = 'en_curso'; return viaje; }
export function cargarComprobante(datos) { const viaje = findViaje(datos.viajeId); if (viaje && !['en_curso', 'finalizado'].includes(viaje.estado)) throw new Error('El comprobante debe asociarse a un viaje en curso.'); const proveedor = ensureProveedor(datos.proveedor, datos.cuit); const comprobante = { id: `C-${store.comprobantes.length + 1}`, estado: 'pendiente', tipo: 'ticket_gasoil', fecha: new Date().toISOString().slice(0, 10), monto: Number(datos.monto), proveedorId: proveedor.id, ...datos }; store.comprobantes.push(comprobante); if (viaje) { viaje.comprobanteIds ??= []; viaje.comprobanteIds.push(comprobante.id); } return comprobante; }
export function validarComprobante(id) { const comprobante = store.comprobantes.find(c => c.id === id); if (!comprobante) throw new Error('Comprobante inexistente.'); comprobante.estado = 'validado'; return comprobante; }
export function finalizarViaje(id, datos) { const viaje = findViaje(id); if (!viaje || viaje.estado !== 'en_curso') throw new Error('Solo se puede finalizar un viaje en curso.'); const comprobantes = store.comprobantes.filter(c => c.viajeId === id); if (comprobantes.some(c => c.estado !== 'validado')) throw new Error('Todos los comprobantes deben estar validados antes de finalizar.'); const consumoEst = consumoEstimado(viaje); viaje.consumoEstimado = consumoEst; viaje.consumoReal = Number(datos.combustible); viaje.distanciaReal = Number(datos.distanciaReal); viaje.iev = calcularIev(viaje.consumoReal, consumoEst, viaje.distanciaReal, viaje.distanciaEstimadaKm); viaje.ievClasificacion = clasificarIev(viaje.iev); viaje.estado = 'finalizado'; viaje.finalizadoEn = datos.finalizadoEn || new Date().toISOString(); viaje.rentabilidad = calcularRentabilidadReal(viaje); viaje.liquidacionEstado = 'pendiente'; viaje.montoLiquidado = calcularLiquidacion(viaje.tarifaAcordada); store.liquidaciones.push({ id: `L-${viaje.numero}`, viajeId: viaje.id, chofer: viaje.chofer, monto: viaje.montoLiquidado, estado: 'pendiente' }); const camion = findCamion(viaje.camion); camion.kmActual += viaje.distanciaReal; camion.kilometraje = camion.kmActual; store.facturas.push({ id: `F-${viaje.numero}`, cliente: viaje.cliente, viajeId: viaje.id, monto: viaje.tarifaAcordada, fechaVencimiento: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), estado: 'pendiente' }); return viaje; }
export function cancelarViaje(id, motivo = 'Cancelado por el Administrador') { const viaje = findViaje(id); if (!viaje || !['planificado', 'en_curso'].includes(viaje.estado)) throw new Error('El viaje no puede cancelarse en su estado actual.'); if (!motivo.trim()) throw new Error('El motivo de cancelación es obligatorio.'); viaje.estado = 'cancelado'; viaje.motivoCancelacion = motivo; return viaje; }
export function registrarPagoLiquidacion(id) { const liquidacion = store.liquidaciones.find(l => l.id === id); if (!liquidacion) throw new Error('Liquidación inexistente.'); liquidacion.estado = 'pagada'; const viaje = findViaje(liquidacion.viajeId); if (viaje) { viaje.liquidacionEstado = 'pagada'; viaje.estado = 'liquidado'; } return liquidacion; }
export function registrarPagoLiquidacionesChofer(chofer, mes) { const liquidaciones = store.liquidaciones.filter(item => { const viaje = findViaje(item.viajeId); return item.chofer === chofer && item.estado === 'pendiente' && (!mes || viaje?.fecha?.slice(0, 7) === mes); }); if (!liquidaciones.length) throw new Error('No hay liquidaciones pendientes para este chofer en el mes seleccionado.'); liquidaciones.forEach(item => registrarPagoLiquidacion(item.id)); return liquidaciones; }
export function registrarCheque(datos) { const cheque = { ...datos, estado: 'en_cartera' }; store.cheques.push(cheque); return cheque; }
export function confirmarCheque(numero, estado = 'cobrado') { const cheque = store.cheques.find(c => c.numero === numero); if (!cheque || !['cobrado', 'pagado'].includes(estado)) throw new Error('Estado de cheque inválido.'); cheque.estado = estado; return cheque; }
export function rechazarCheque(numero, motivo) { const cheque = store.cheques.find(c => c.numero === numero); if (!cheque || !motivo?.trim()) throw new Error('El motivo de rechazo es obligatorio.'); cheque.estado = 'rechazado'; cheque.motivoRechazo = motivo; return cheque; }
export function registrarService(patente, datos) { const camion = findCamion(patente); if (!camion) throw new Error('Camión inexistente.'); const proveedor = ensureProveedor(datos.proveedor, datos.cuit); store.services ??= []; store.comprobantes ??= []; const service = { id: `S-${store.services.length + 1}`, camion: patente, proveedor: datos.proveedor, cuit: datos.cuit, monto: Number(datos.monto), fecha: datos.fecha || new Date().toISOString().slice(0, 10), km: camion.kmActual }; store.services.push(service); store.comprobantes.push({ id: `C-${store.comprobantes.length + 1}`, estado: 'validado', tipo: 'factura_recibida', fecha: service.fecha, monto: service.monto, proveedorId: proveedor.id, camion: patente }); camion.kmUltimoService = camion.kmActual; if (datos.kmActual != null) camion.kmUltimoService = Number(datos.kmActual); camion.fechaUltimoService = service.fecha; return service; }
export function registrarCobroFactura(id) { const factura = store.facturas.find(f => f.id === id); if (!factura) throw new Error('Factura inexistente.'); factura.estado = 'cobrada'; return factura; }
export function reiniciarDemo() { normalizeSeedDates(); seed.viajes.forEach(viaje => { viaje.ruta = viaje.ruta.replaceAll('->', '→'); }); for (const key of Object.keys(seed)) store[key] = structuredClone(seed[key]); return store; }
export function alertas() { const limite = new Date(Date.now() + 7 * 86400000); return [...store.viajes.filter(v => v.iev != null && v.iev < 40).map(v => ({ nivel: 'Urgente', tipo: 'iev', viajeId: v.id })), ...store.comprobantes.filter(c => c.estado === 'rechazado').map(c => ({ nivel: 'Urgente', tipo: 'comprobante', comprobanteId: c.id })), ...store.cheques.filter(c => c.estado === 'en_cartera' && new Date(`${c.fechaVencimiento}T23:59:59`) <= limite).map(c => ({ nivel: 'Urgente', tipo: 'cheque', numero: c.numero })), ...store.camiones.filter(serviceProximo).map(c => ({ nivel: 'Preventiva', tipo: 'service', patente: c.patente })), ...store.notificaciones.filter(n => !n.leida && n.tipo === 'asignacion_viaje').map(n => ({ nivel: 'Informativa', tipo: 'asignacion', viajeId: n.viajeId, chofer: n.chofer }))]; }
function ensureProveedor(nombre, cuit) { let proveedor = store.proveedores.find(p => p.cuit === cuit); if (!proveedor) { proveedor = { id: `PROV-${store.proveedores.length + 1}`, nombre, cuit }; store.proveedores.push(proveedor); } return proveedor; }
export function formatMoney(value = 0) { return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value); }
