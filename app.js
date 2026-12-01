import { renderAdminView } from './roles/administrador/index.js';
import { renderDriverView } from './roles/chofer/index.js';
import { answerAi, renderAiModal } from './modulos/ia/index.js';
import { addViaje, cancelarViaje, cargarComprobante, calcularRentabilidadProyectada, consumoEstimado, finalizarViaje, findCamion, findViaje, iniciarViaje, registrarCheque, registrarCobroFactura, registrarPagoLiquidacion, registrarService, confirmarCheque, reiniciarDemo, store, validarComprobante } from './data/store.js';

const app = document.querySelector('#app');
const toastElement = document.querySelector('#toast');
const state = { authenticated: false, role: null, page: 'dashboard', modal: null, toastTimer: null, aiMessages: [], selectedTripId: null, receiptId: null, receiptScanned: false, alertFilter: 'all' };

function renderLogin() { app.innerHTML = `<main class="login-page"><div class="login-title">Log In</div><div class="login-stage single-login-stage"><section class="login-card"><div class="login-card-head">JP ZAMPA</div><div class="login-card-body"><h1>Iniciar sesión</h1><p class="login-subtitle">Sistema de Gestión Logística y Administrativa</p><form data-login-form><label>EMAIL O LEGAJO</label><input name="identity" required><label>CONTRASEÑA</label><input name="password" type="password" required><p class="login-error" data-login-error></p><button class="login-button">Iniciar sesión</button></form><button class="forgot">¿Olvidaste tu contraseña? Contactá al administrador</button><p class="login-note">Acceso restringido a personal autorizado</p></div></section></div></main>`; }
function adminNavigation() { const items = [['dashboard', 'Dashboard (KPIs / IEV)'], ['routes', 'Gestión de viajes'], ['alerts', 'Alertas'], ['fleet', 'Mantenimiento de Flota'], ['checks', 'Cartera de cheques'], ['settlements', 'Liquidaciones'], ['accounts', 'Cuentas corrientes']]; return `<nav class="nav">${items.map(([id, label]) => `<button class="${state.page === id ? 'active' : ''}" data-page="${id}">${label}</button>`).join('')}</nav>`; }
function render() { if (!state.authenticated) { renderLogin(); return; } const admin = state.role === 'admin'; document.body.classList.toggle('admin-mode', admin); document.body.classList.toggle('driver-mode', !admin); const label = { 'driver-home': 'Mis viajes', 'driver-history': 'Historial', 'driver-profile': 'Perfil' }[state.page] || 'Resumen'; const content = admin ? renderAdminView(state.page, state) : renderDriverView(state.page, state); app.innerHTML = `<div class="app-shell"><aside class="sidebar"><div class="brand"><strong>Transporte JP</strong></div>${admin ? adminNavigation() : ''}</aside><main class="main"><header class="topbar"><div class="crumb">Inicio / <b>${label}</b></div><div class="top-actions"><button class="icon-btn" data-action="notifications">♧</button>${admin ? '<div class="admin-profile"><b>Juan Pablo Zampa</b><small>Admin</small></div>' : ''}</div></header><section class="content">${content}</section></main></div>`; if (state.modal) app.insertAdjacentHTML('beforeend', renderModal()); }
function toast(message) { toastElement.textContent = message; toastElement.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toastElement.classList.remove('show'), 2600); }
function options(items, key, text) { return items.map(item => `<option value="${item[key]}">${text(item)}</option>`).join(''); }
function renderModal() {
  if (state.modal === 'receipt' && !state.receiptScanned) return `<div class="modal-backdrop"><form class="modal" data-receipt-form><button type="button" class="modal-close" data-action="close-modal">x</button><p class="eyebrow">Viaje ${state.selectedTripId}</p><h2>Cargar comprobante</h2><p>Tomá una foto del ticket para extraer sus datos.</p><button type="button" class="secondary" data-action="simulate-photo">Tomar foto del ticket</button><div class="form-grid"><div class="field"><label>PROVEEDOR</label><input placeholder="Se completa con OCR" disabled></div><div class="field"><label>CUIT</label><input placeholder="Se completa con OCR" disabled></div><div class="field"><label>TIPO</label><select disabled><option>Ticket gasoil</option></select></div><div class="field"><label>MONTO</label><input placeholder="Se completa con OCR" disabled></div></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button type="button" class="primary" disabled>Confirmar comprobante</button></div></form></div>`;
  if (state.modal === 'service-history') {
    const items = (store.services || []).filter(service => service.camion === state.selectedTruckId);
    return `<div class="modal-backdrop"><div class="modal"><button class="modal-close" data-action="close-modal">x</button><p class="eyebrow">Mantenimiento de flota</p><h2>Historial de service</h2><p>Unidad seleccionada: <b>${state.selectedTruckId}</b></p><div class="service-history-list">${items.map(service => `<article class="history-item"><b>${service.fecha}</b><span>${service.proveedor}</span><span>${money(service.monto)}</span><small>${Number(service.km).toLocaleString('es-AR')} km</small></article>`).join('') || '<div class="empty">No hay services registrados para este camión.</div>'}</div><div class="modal-actions"><button class="secondary" data-action="close-modal">Cerrar</button></div></div></div>`;
  }
  if (state.modal === 'receipt-list') { const items = store.comprobantes.filter(item => item.viajeId === state.selectedTripId); return `<div class="modal-backdrop"><div class="modal"><button class="modal-close" data-action="close-modal">x</button><p class="eyebrow">Seguimiento documental</p><h2>Comprobantes del viaje ${state.selectedTripId}</h2><div class="receipt-tracking-list">${items.map(item => `<article><div><b>${item.tipo}</b><small>${item.proveedorId || 'Proveedor pendiente'} · ${item.fecha}</small></div><strong>${money(item.monto)}</strong><span class="status ${item.estado === 'validado' ? 'green' : item.estado === 'rechazado' ? 'red' : 'amber'}">${item.estado}</span></article>`).join('') || '<div class="empty">Todavía no hay comprobantes cargados para este viaje.</div>'}</div><div class="modal-actions"><button class="secondary" data-action="close-modal">Cerrar</button></div></div></div>`; }
  if (state.modal === 'confirm-finance') return `<div class="modal-backdrop"><div class="modal"><button class="modal-close" data-action="close-modal">x</button><p class="eyebrow">Confirmar operación</p><h2>${state.confirmFinanceAction === 'collect-invoice' ? 'Registrar cobro' : 'Registrar pago'}</h2><p>${state.confirmFinanceAction === 'collect-invoice' ? `¿Confirmás registrar el cobro de la factura ${state.confirmFinanceId}?` : `¿Confirmás registrar el pago de la liquidación ${state.confirmFinanceId}?`}</p><p class="modal-note">Podés cancelar ahora y los datos no se modificarán.</p><div class="modal-actions"><button class="secondary" data-action="close-modal">Volver</button><button class="primary" data-action="confirm-finance">Confirmar</button></div></div></div>`;
  if (state.modal === 'manage-check') return `<div class="modal-backdrop"><div class="modal"><button class="modal-close" data-action="close-modal">×</button><p class="eyebrow">Cartera de cheques</p><h2>Gestionar cheque ${state.selectedCheckNumber}</h2><p>Seleccioná la acción que querés realizar.</p><div class="modal-actions"><button class="secondary" data-action="close-modal">Cancelar</button><button class="primary" data-action="settle-check" data-check-status="cobrado">Marcar cobrado</button><button class="primary" data-action="settle-check" data-check-status="pagado">Marcar pagado</button></div></div></div>`;
  if (state.modal === 'notifications' && state.role === 'driver') return renderDriverNotifications();
  if (state.modal === 'new-check') return `<div class="modal-backdrop"><form class="modal" data-check-form><button type="button" class="modal-close" data-action="close-modal">Ã—</button><p class="eyebrow">Cartera de cheques</p><h2>Registrar nuevo cheque</h2><p>Completa todos los datos del cheque en una sola pantalla.</p><div class="form-grid"><div class="field"><label>NÚMERO</label><input name="numero" placeholder="#4535" required></div><div class="field"><label>TIPO</label><select name="tipo"><option value="recibido">Recibido</option><option value="emitido">Emitido</option></select></div><div class="field"><label>CLIENTE / PROVEEDOR</label><input name="clienteProveedor" required></div><div class="field"><label>MONTO</label><input name="monto" type="number" min="1" required></div><div class="field"><label>FECHA DE VENCIMIENTO</label><input name="fechaVencimiento" type="date" required></div></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button class="primary">Guardar cheque</button></div></form></div>`;
  if (state.modal === 'register-service') return `<div class="modal-backdrop"><form class="modal" data-service-form><button type="button" class="modal-close" data-action="close-modal">Ã—</button><p class="eyebrow">Mantenimiento de flota</p><h2>Registrar service</h2><p>Unidad seleccionada: <b>${state.selectedTruckId}</b></p><div class="form-grid"><div class="field"><label>PROVEEDOR</label><input name="proveedor" placeholder="Taller Mecanico San Anton" required></div><div class="field"><label>CUIT</label><input name="cuit" placeholder="30-00000000-0" required></div><div class="field"><label>MONTO</label><input name="monto" type="number" min="1" required></div><div class="field"><label>FECHA DEL SERVICE</label><input name="fecha" type="date" required></div></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button class="primary">Guardar service</button></div></form></div>`;
  if (state.modal === 'ai') return renderAiModal(state.aiMessages, state.role);
  if (state.modal === 'notifications') return `<div class="modal-backdrop"><div class="modal"><button class="modal-close" data-action="close-modal">×</button><h2>Mis Notificaciones</h2><p>Información importante para tu jornada.</p><div class="notification-card notification-info"><b>Asignación de viaje</b><p>Las nuevas asignaciones se derivan del store.</p><span>Informativa</span></div></div></div>`;
  if (state.modal === 'cancel-trip') return `<div class="modal-backdrop"><form class="modal" data-cancel-form><h2>¿Cancelar viaje?</h2><p>El motivo es obligatorio.</p><textarea name="motivo" required placeholder="Indicá el motivo"></textarea><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Volver</button><button class="danger">Sí, cancelar viaje</button></div></form></div>`;
  if (state.modal === 'receipt') return `<div class="modal-backdrop"><form class="modal" data-receipt-form><button type="button" class="modal-close" data-action="close-modal">×</button><p class="eyebrow">Viaje ${state.selectedTripId}</p><h2>Cargar comprobante</h2><p>OCR simulado: revisá los datos extraídos.</p><button type="button" class="secondary" data-action="simulate-photo">Tomar foto del ticket</button><div class="form-grid"><div class="field"><label>PROVEEDOR</label><input name="proveedor" value="YPF Autopista" required></div><div class="field"><label>CUIT</label><input name="cuit" value="30-54668997-9" required></div><div class="field"><label>TIPO</label><select name="tipo"><option value="ticket_gasoil">Ticket gasoil</option><option value="factura_recibida">Factura recibida</option><option value="peaje">Peaje</option></select></div><div class="field"><label>MONTO</label><input name="monto" type="number" value="45800" required></div></div><div class="modal-actions"><button type="button" class="secondary" data-action="simulate-fail">Cargarlo manualmente</button><button class="primary">Confirmar comprobante</button></div></form></div>`;
  if (state.modal === 'receipt-manual') return `<div class="modal-backdrop"><form class="modal" data-manual-receipt-form><h2>Completar comprobante</h2><p>El OCR rechazó la lectura. Corregí y validá los datos manualmente.</p><div class="form-grid"><div class="field"><label>PROVEEDOR</label><input name="proveedor" required></div><div class="field"><label>CUIT</label><input name="cuit" required></div><div class="field"><label>MONTO</label><input name="monto" type="number" required></div></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button class="primary">Validar comprobante</button></div></form></div>`;
  if (state.modal === 'new-trip') return `<div class="modal-backdrop"><form class="modal" data-trip-form><h2>Nuevo viaje</h2><div class="form-grid"><div class="field"><label>ORIGEN</label><input name="origen" required></div><div class="field"><label>DESTINO</label><input name="destino" required></div><div class="field"><label>CAMIÓN</label><select name="camion" required><option value="">Seleccionar</option>${options(store.camiones, 'patente', c => `${c.patente} (${c.modelo})`)}</select></div><div class="field"><label>CHOFER</label><select name="chofer" required><option value="">Seleccionar</option>${options(store.choferes, 'nombre', c => c.nombre)}</select></div><div class="field"><label>CLIENTE</label><select name="cliente" required><option value="">Seleccionar</option>${options(store.clientes, 'nombre', c => c.nombre)}</select></div><div class="field"><label>TARIFA</label><input name="tarifa" type="number" min="1" required></div><div class="field"><label>DISTANCIA ESTIMADA</label><input name="distancia" type="number" min="1" required></div><div class="field"><label>FECHA</label><input name="fecha" type="date" required></div></div><div class="trip-estimate is-hidden"><b>✦ Estimación inteligente</b><p data-estimate-consumption></p><p data-estimate-profit></p></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button class="primary">Guardar viaje</button></div></form></div>`;
  if (state.modal === 'finalize-trip') { const viaje = findViaje(state.selectedTripId); const estimate = consumoEstimado(viaje); return `<div class="modal-backdrop"><form class="modal" data-finalize-form><h2>Finalizar viaje (${viaje.id})</h2><p>Ingresá los valores reales para calcular IEV y liquidación.</p><div class="form-grid"><div class="field"><label>CONSUMO REAL</label><input name="combustible" type="number" step="0.1" value="${estimate}" required></div><div class="field"><label>DISTANCIA REAL</label><input name="distanciaReal" type="number" value="${viaje.distanciaEstimadaKm}" required></div><div class="field"><label>FECHA Y HORA</label><input name="finalizadoEn" type="datetime-local" required></div></div><div class="trip-estimate visible"><b>✦ Estimación automática al finalizar</b><p>Consumo estimado: ${estimate} litros.</p></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button class="primary">Confirmar cierre</button></div></form></div>`; }
  return '';
}
function renderDriverNotifications() { const driver = store.choferes.find(item => item.legajo === '1042'); const items = store.notificaciones.filter(item => !item.chofer || item.chofer === driver?.nombre || item.choferId === driver?.legajo); return `<div class="modal-backdrop"><div class="modal notification-modal"><button class="modal-close" data-action="close-modal">×</button><div class="notification-heading"><h2>Mis Notificaciones</h2><p>Información derivada de tus viajes y liquidaciones.</p></div><div class="notification-list">${items.map(item => `<article class="notification-card notification-info"><div><b>${item.tipo === 'liquidacion_pagada' ? 'Liquidación pagada' : 'Asignación de viaje'}</b><p>${item.tipo === 'liquidacion_pagada' ? 'Tu liquidación fue registrada como pagada.' : `Se te asignó el viaje ${item.viajeId || ''}.`}</p></div><span>Informativa</span></article>`).join('') || '<div class="empty">No tenés notificaciones nuevas.</div>'}</div></div></div>`; }
function handle(action, event) { try { if (action === 'logout') { state.authenticated = false; state.role = null; render(); return; } if (action === 'notifications') state.modal = 'notifications'; if (action === 'new-trip') state.modal = 'new-trip'; if (action === 'start-trip') { iniciarViaje(event.target.dataset.tripId); toast('Viaje iniciado'); } if (['cancel-trip', 'finalize-trip', 'upload-receipt'].includes(action)) { state.selectedTripId = event.target.dataset.tripId; state.modal = action === 'upload-receipt' ? 'receipt' : action; } if (action === 'simulate-photo') toast('Foto capturada. OCR completado.'); if (action === 'simulate-fail') { const comp = cargarComprobante({ viajeId: state.selectedTripId, proveedor: 'Proveedor no identificado', cuit: 'Pendiente', monto: 0, estado: 'rechazado', ocr: true }); state.receiptId = comp.id; state.modal = 'receipt-manual'; toast('Lectura rechazada: corregí los datos manualmente.'); } if (action === 'ai-open') state.modal = 'ai'; if (action === 'close-modal') state.modal = null; render(); } catch (error) { toast(error.message); } }
document.addEventListener('click', event => { const page = event.target.closest('[data-page]'); const filter = event.target.closest('[data-alert-filter]'); const action = event.target.closest('[data-action]'); if (page) { state.page = page.dataset.page; render(); } else if (filter) { state.alertFilter = filter.dataset.alertFilter; render(); } else if (action) handle(action.dataset.action, event); });
document.addEventListener('input', event => { const form = event.target.closest('[data-trip-form]'); if (!form) return; const complete = [...form.querySelectorAll('[required]')].every(input => input.value.trim()); const estimate = form.querySelector('.trip-estimate'); estimate?.classList.toggle('is-hidden', !complete); if (!complete) return; const trip = { camion: form.camion.value, distanciaEstimadaKm: Number(form.distancia.value), tarifaAcordada: Number(form.tarifa.value) }; form.querySelector('[data-estimate-consumption]').textContent = `Consumo estimado: ${consumoEstimado(trip)} litros.`; form.querySelector('[data-estimate-profit]').textContent = `Rentabilidad proyectada: ${money(calcularRentabilidadProyectada(trip))}.`; });
document.addEventListener('submit', event => { try { const form = event.target; if (form.matches('[data-login-form]')) { event.preventDefault(); const data = new FormData(form); const identity = String(data.get('identity')).trim(); if (data.get('password') !== 'jpzampa2026' || (!identity.includes('@') && !/^\d+$/.test(identity))) { form.querySelector('[data-login-error]').textContent = 'Credenciales inválidas.'; return; } state.role = identity.includes('@') ? 'admin' : 'driver'; state.authenticated = true; state.page = state.role === 'admin' ? 'dashboard' : 'driver-home'; render(); } if (form.matches('[data-trip-form]')) { event.preventDefault(); const d = new FormData(form); addViaje({ ruta: `${d.get('origen')} → ${d.get('destino')}`, camion: d.get('camion'), chofer: d.get('chofer'), cliente: d.get('cliente'), tarifa: Number(d.get('tarifa')), distancia: Number(d.get('distancia')), fecha: d.get('fecha') }); state.modal = null; render(); toast('Viaje guardado y notificación creada.'); } if (form.matches('[data-cancel-form]')) { event.preventDefault(); cancelarViaje(state.selectedTripId, String(new FormData(form).get('motivo'))); state.modal = null; render(); toast('Viaje cancelado.'); } if (form.matches('[data-receipt-form]')) { event.preventDefault(); const d = new FormData(form); cargarComprobante({ viajeId: state.selectedTripId, proveedor: d.get('proveedor'), cuit: d.get('cuit'), tipo: d.get('tipo'), monto: Number(d.get('monto')), estado: 'validado', ocr: true }); state.modal = null; render(); toast('Comprobante validado por OCR.'); } if (form.matches('[data-manual-receipt-form]')) { event.preventDefault(); validarComprobante(state.receiptId); state.modal = null; render(); toast('Comprobante corregido y validado.'); } if (form.matches('[data-finalize-form]')) { event.preventDefault(); const d = new FormData(form); finalizarViaje(state.selectedTripId, { combustible: Number(d.get('combustible')), distanciaReal: Number(d.get('distanciaReal')), finalizadoEn: d.get('finalizadoEn') }); state.modal = null; render(); toast('Viaje finalizado y liquidación pendiente.'); } } catch (error) { toast(error.message); } });
function money(value) { return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value); }
render();
document.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  try {
    if (action === 'new-check') { const numero = prompt('Número de cheque'); const monto = Number(prompt('Monto')); const vencimiento = prompt('Fecha de vencimiento (AAAA-MM-DD)'); if (numero && monto > 0 && vencimiento) { registrarCheque({ numero, tipo: 'recibido', clienteProveedor: 'ACA Timbúes', monto, fechaVencimiento: vencimiento }); render(); toast('Cheque registrado.'); } }
    if (action === 'manage-check') { const numero = event.target.dataset.checkId; const next = prompt('Escribí cobrado o pagado'); if (next === 'cobrado' || next === 'pagado') { confirmarCheque(numero, next); render(); toast('Cheque actualizado.'); } }
    if (action === 'pay-settlement') { registrarPagoLiquidacion(event.target.dataset.settlementId); render(); toast('Pago registrado.'); }
    if (action === 'collect-invoice') { registrarCobroFactura(event.target.dataset.invoiceId); render(); toast('Cobro registrado.'); }
  } catch (error) { toast(error.message); }
});
document.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action !== 'register-service' && action !== 'service-history') return;
  try {
    const truck = event.target.closest('[data-action]')?.dataset.truckId;
    if (action === 'register-service') { const proveedor = prompt('Proveedor del service'); const cuit = prompt('CUIT'); const monto = Number(prompt('Monto')); if (proveedor && cuit && monto > 0) { registrarService(truck, { proveedor, cuit, monto }); render(); toast('Service registrado.'); } }
    if (action === 'service-history') { state.selectedTruckId = truck; state.modal = 'service-history'; render(); }
  } catch (error) { toast(error.message); }
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  const action = button?.dataset.action;
  if (action !== 'register-service' && action !== 'service-history') return;
  try {
    const truck = button.dataset.truckId;
    if (action === 'register-service') {
      const proveedor = prompt('Proveedor del service');
      const cuit = prompt('CUIT del proveedor');
      const monto = Number(prompt('Monto del service'));
      const fecha = prompt('Fecha (AAAA-MM-DD)') || undefined;
      if (proveedor && cuit && monto > 0) {
        registrarService(truck, { proveedor, cuit, monto, fecha });
        render();
        toast('Service registrado.');
      }
      return;
    }
    const history = (store.services || []).filter(service => service.camion === truck);
    state.selectedTruckId = truck;
    state.modal = 'service-history';
    render();
    return;
    alert(history.length ? history.map(service => `${service.fecha} · ${service.proveedor} · ${money(service.monto)}`).join('\\n') : 'No hay services registrados para este camión.');
  } catch (error) {
    toast(error.message);
  }
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  const action = button?.dataset.action;
  if (action === 'new-check') { event.stopImmediatePropagation(); state.modal = 'new-check'; render(); }
  if (action === 'register-service') { event.stopImmediatePropagation(); state.selectedTruckId = button.dataset.truckId; state.modal = 'register-service'; render(); }
}, true);

document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('[data-check-form], [data-service-form]')) return;
  event.preventDefault();
  try {
    const data = new FormData(form);
    if (form.matches('[data-check-form]')) {
      registrarCheque({ numero: data.get('numero'), tipo: data.get('tipo'), clienteProveedor: data.get('clienteProveedor'), monto: Number(data.get('monto')), fechaVencimiento: data.get('fechaVencimiento') });
      state.modal = null; render(); toast('Cheque registrado.');
    } else {
      registrarService(state.selectedTruckId, { proveedor: data.get('proveedor'), cuit: data.get('cuit'), monto: Number(data.get('monto')), fecha: data.get('fecha') });
      state.modal = null; render(); toast('Service registrado.');
    }
  } catch (error) { toast(error.message); }
}, true);
function cleanEntryModal() {
  const modal = document.querySelector('.modal-backdrop:last-child');
  if (!modal) return;
  const close = modal.querySelector('.modal-close');
  if (close) close.textContent = '×';
  const form = modal.querySelector('[data-check-form], [data-service-form]');
  if (!form) return;
  const labels = [...form.querySelectorAll('.field label')];
  if (form.matches('[data-check-form]')) {
    labels[0].textContent = 'NUMERO';
    labels[1].textContent = 'TIPO';
    form.querySelector('p:not(.eyebrow)')?.replaceChildren(document.createTextNode('Completa todos los datos del cheque en una sola pantalla.'));
  } else {
    const provider = form.querySelector('[name="proveedor"]');
    if (provider) provider.placeholder = 'Taller Mecanico San Anton';
  }
}
document.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'new-check' || action === 'register-service') setTimeout(cleanEntryModal, 0);
});
document.addEventListener('submit', event => {
  const form = event.target.closest('[data-ai-form]');
  if (!form) return;
  event.preventDefault();
  const query = new FormData(form).get('query');
  state.aiMessages.push({ from: 'user', text: query });
  state.aiMessages.push({ from: 'ai', text: answerAi(query) });
  render();
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action="ai-checks"]');
  if (!button) return;
  event.stopImmediatePropagation();
  state.modal = null;
  state.page = 'checks';
  render();
}, true);
function mountProfileMenu() { const top = document.querySelector('.top-actions'); if (!top || top.querySelector('.top-profile')) return; const admin = document.body.classList.contains('admin-mode'); top.insertAdjacentHTML('beforeend', `<div class="top-profile"><button class="top-profile-trigger" data-action="profile-toggle"><span class="top-profile-avatar">${admin ? 'JP' : 'CG'}</span><span><b>${admin ? 'Juan Pablo Zampa' : 'Carlos Gómez'}</b><small>${admin ? 'Admin' : 'Chofer'}</small></span><span class="top-profile-chevron">⌄</span></button><div class="profile-menu is-hidden"><div class="profile-menu-user"><b>${admin ? 'Juan Pablo Zampa' : 'Carlos Gómez'}</b><small>${admin ? 'Responsable de Logística y Operaciones' : 'Chofer'}</small></div><button data-action="logout">Cerrar sesión</button></div></div>`); }
new MutationObserver(() => { mountProfileMenu(); mountNotificationBadge(); mountResetDemo(); mountTripStartTime(); }).observe(document.querySelector('#app'), { childList: true });
document.addEventListener('click', event => { const toggle = event.target.closest('[data-action="profile-toggle"]'); if (toggle) { event.preventDefault(); event.stopImmediatePropagation(); toggle.nextElementSibling.classList.toggle('is-hidden'); } }, true);
function mountNotificationBadge() { const button = document.querySelector('.icon-btn[data-action="notifications"]'); if (!button) return; const pending = store.notificaciones.some(item => !item.leida); button.classList.toggle('has-pending', pending); if (pending && !button.querySelector('.notification-dot')) button.insertAdjacentHTML('beforeend', '<span class="notification-dot"></span>'); if (!pending) button.querySelector('.notification-dot')?.remove(); }
function mountResetDemo() { if (!document.body.classList.contains('admin-mode')) return; const menu = document.querySelector('.profile-menu'); if (menu && !menu.querySelector('[data-action="reset-demo"]')) menu.insertAdjacentHTML('beforeend', '<button class="reset-demo-button" data-action="reset-demo">Reiniciar demo</button>'); }
document.addEventListener('click', event => { const button = event.target.closest('[data-action="reset-demo"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); reiniciarDemo(); state.modal = null; state.aiMessages = []; button.closest('.profile-menu')?.classList.add('is-hidden'); render(); toast('Demo reiniciada.'); }, true);
function mountTripStartTime() { const form = document.querySelector('[data-trip-form]'); if (!form || form.querySelector('[name="horaInicio"]')) return; const actions = form.querySelector('.modal-actions'); if (actions) actions.insertAdjacentHTML('beforebegin', '<div class="field full trip-start-time"><label>HORA DE INICIO</label><input name="horaInicio" type="time" required></div>'); }
document.addEventListener('submit', event => { const form = event.target.closest('[data-trip-form]'); if (!form) return; const horaInicio = form.querySelector('[name="horaInicio"]')?.value; if (horaInicio) setTimeout(() => { if (store.viajes[0]) store.viajes[0].horaInicio = horaInicio; }, 0); });
document.addEventListener('click', event => { const button = event.target.closest('[data-action="manage-check"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); state.selectedCheckNumber = button.dataset.checkId; state.modal = 'manage-check'; render(); }, true);
document.addEventListener('click', event => { const button = event.target.closest('[data-action="settle-check"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); try { confirmarCheque(state.selectedCheckNumber, button.dataset.checkStatus); state.modal = null; render(); toast(button.dataset.checkStatus === 'cobrado' ? 'Cheque marcado como cobrado.' : 'Cheque marcado como pagado.'); } catch (error) { toast(error.message); } }, true);
document.addEventListener('click', event => { const button = event.target.closest('[data-action="simulate-photo"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); state.receiptScanned = true; render(); toast('Foto capturada. OCR completado.'); }, true);
document.addEventListener('click', event => { const button = event.target.closest('[data-action="view-receipts"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); state.selectedTripId = button.dataset.tripId; state.modal = 'receipt-list'; render(); }, true);
document.addEventListener('click', event => { const button = event.target.closest('[data-action="collect-invoice"], [data-action="pay-settlement"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); state.confirmFinanceAction = button.dataset.action; state.confirmFinanceId = button.dataset.invoiceId || button.dataset.settlementId; state.modal = 'confirm-finance'; render(); }, true);
document.addEventListener('click', event => { const button = event.target.closest('[data-action="confirm-finance"]'); if (!button) return; event.preventDefault(); event.stopImmediatePropagation(); try { if (state.confirmFinanceAction === 'collect-invoice') registrarCobroFactura(state.confirmFinanceId); else registrarPagoLiquidacion(state.confirmFinanceId); state.modal = null; render(); toast(state.confirmFinanceAction === 'collect-invoice' ? 'Cobro registrado.' : 'Pago registrado.'); } catch (error) { toast(error.message); } }, true);
