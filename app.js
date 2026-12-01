import { renderAdminView } from './roles/administrador/index.js';
import { renderDriverView } from './roles/chofer/index.js';
import { renderAiModal } from './modulos/ia/index.js';
import { addViaje, cancelarViaje, finalizarViaje, findViaje } from './data/store.js';

const app = document.querySelector('#app');
const toastElement = document.querySelector('#toast');
const state = { authenticated: false, role: null, page: 'dashboard', modal: null, toastTimer: null, aiMessages: [], receiptLoaded: false, profileMenuOpen: false, selectedTripId: null, alertFilter: 'all' };

function renderLogin() {
  app.innerHTML = `<main class="login-page"><div class="login-title">Log In</div><div class="login-stage single-login-stage"><section class="login-card"><div class="login-card-head">JP ZAMPA</div><div class="login-card-body"><h1>Iniciar sesión</h1><p class="login-subtitle">Sistema de Gestión Logística y Administrativa</p><form data-login-form><label>EMAIL O LEGAJO</label><input name="identity" placeholder="juan.zampa@jpzampa.com o 1042" required><label>CONTRASEÑA</label><input name="password" type="password" required><p class="login-error" data-login-error></p><button class="login-button">Iniciar sesión</button></form><button class="forgot">¿Olvidaste tu contraseña? Contactá al administrador</button><p class="login-note">Acceso restringido a personal autorizado</p></div></section></div></main>`;
}

function adminNavigation() {
  const extraItems = [['checks', 'Cartera de cheques'], ['settlements', 'Liquidaciones'], ['accounts', 'Cuentas corrientes']];
  const extraNavigation = extraItems.map(([id, label]) => `<button class="${state.page === id ? 'active' : ''}" data-page="${id}">${label}</button>`).join('');
  const items = [['dashboard', 'Dashboard (KPIs / IEV)'], ['routes', 'Gestión de viajes'], ['alerts', 'Alertas'], ['fleet', 'Mantenimiento de Flota']];
  return `<nav class="nav">${items.map(([id, label]) => `<button class="${state.page === id ? 'active' : ''}" data-page="${id}">${label}</button>`).join('')}${extraNavigation}</nav>`;
}

function driverPageLabel() { return { 'driver-home': 'Mis viajes', 'driver-history': 'Historial', 'driver-profile': 'Perfil' }[state.page] || 'Mis viajes'; }

function renderShell(content) {
  const admin = state.role === 'admin';
  document.body.classList.toggle('driver-mode', !admin);
  document.body.classList.toggle('admin-mode', admin);
  app.innerHTML = `<div class="app-shell"><aside class="sidebar"><div class="brand"><div class="brand-mark">JP</div><div><strong>Transporte JP</strong><span>Zampa · gestión operativa</span></div></div>${admin ? adminNavigation() : ''}</aside><main class="main"><header class="topbar"><div class="crumb">Inicio <span> / </span> <b>${admin ? 'Resumen' : driverPageLabel()}</b></div><div class="top-actions"><button class="icon-btn" data-action="notifications">♧<i class="dot"></i></button>${admin ? '<div class="admin-profile"><div class="admin-profile-avatar">♙</div><div><b>Juan Pablo Zampa</b><small>Admin</small></div></div>' : ''}</div></header><section class="content">${content}</section></main></div>`;
  if (state.modal) app.insertAdjacentHTML('beforeend', renderModal());
}

function render() {
  if (!state.authenticated) { document.body.classList.remove('driver-mode', 'admin-mode'); renderLogin(); return; }
  renderShell(state.role === 'admin' ? renderAdminView(state.page, state) : renderDriverView(state.page, state));
}

function showToast(message) { toastElement.textContent = message; toastElement.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toastElement.classList.remove('show'), 2600); }
function toggleProfileMenu() { const target = document.querySelector('.top-actions'); if (!target) return; const menu = target.querySelector('.profile-menu'); if (menu) { menu.remove(); return; } target.insertAdjacentHTML('beforeend', '<div class="profile-menu"><div class="profile-menu-user"><b>Juan Pablo Zampa</b><small>Responsable de Logística y Operaciones</small></div><button data-action="logout">Cerrar sesión</button></div>'); }
function updateTripEstimate(form) { const estimate = form.querySelector('.trip-estimate'); if (estimate) estimate.classList.toggle('is-hidden', ![...form.querySelectorAll('[required]')].every(input => input.value.trim())); }

function renderModal() {
  if (state.modal === 'ai') return renderAiModal(state.aiMessages, state.role);
  if (state.modal === 'notifications') return `<div class="modal-backdrop"><div class="modal notification-modal"><button class="modal-close" data-action="close-modal">×</button><div class="notification-heading"><p class="eyebrow">Centro de avisos</p><h2>Mis Notificaciones</h2><p>Información importante para tu jornada.</p></div><div class="notification-list"><article class="notification-card notification-danger"><div><b>Comprobante rechazado</b><p>El comprobante de combustible no pudo procesarse por datos incompletos.</p></div><span>Urgente</span></article><article class="notification-card notification-warning"><div><b>Viaje pendiente de inicio</b><p>Tenés un viaje asignado pendiente de inicio.</p></div><span>Preventiva</span></article><article class="notification-card notification-info"><div><b>Asignación de viaje</b><p>Se asignó un nuevo viaje a tu jornada.</p></div><span>Informativa</span></article></div></div></div>`;
  if (state.modal === 'cancel-trip') return `<div class="modal-backdrop"><div class="modal confirm-modal"><button class="modal-close" data-action="close-modal">×</button><h2>¿Cancelar viaje?</h2><p>Esta acción requiere confirmación.</p><div class="modal-actions"><button class="secondary" data-action="close-modal">Volver</button><button class="danger" data-action="confirm-cancel-trip">Sí, cancelar viaje</button></div></div></div>`;
  if (state.modal === 'new-trip') return `<div class="modal-backdrop"><form class="modal trip-form-modal" data-trip-form><button type="button" class="modal-close" data-action="close-modal">×</button><p class="eyebrow">Gestión de viajes</p><h2>Nuevo viaje</h2><p>Completá los datos operativos para planificar el viaje.</p><div class="form-grid"><div class="field"><label>ORIGEN</label><input name="origen" required></div><div class="field"><label>DESTINO</label><input name="destino" required></div><div class="field"><label>CAMIÓN ASIGNADO</label><input name="camion" required></div><div class="field"><label>CHOFER</label><input name="chofer" required></div><div class="field"><label>CLIENTE / ACOPIADOR</label><input name="cliente" required></div><div class="field"><label>TARIFA ACORDADA ($)</label><input name="tarifa" type="number" required></div><div class="field"><label>DISTANCIA ESTIMADA (KM)</label><input name="distancia" type="number" required></div><div class="field"><label>FECHA DE SALIDA</label><input name="fecha" type="date" required></div></div><div class="trip-estimate is-hidden"><b>✦ Estimación inteligente del viaje</b><p>Se calculará con los datos del camión y la tarifa.</p></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button type="submit" class="primary">Guardar viaje</button></div></form></div>`;
  if (state.modal === 'finalize-trip') { const viaje = findViaje(state.selectedTripId); return `<div class="modal-backdrop"><form class="modal finalize-modal" data-finalize-form><button type="button" class="modal-close" data-action="close-modal">×</button><p class="eyebrow">Gestión de viajes / Finalizar viaje</p><h2>Finalizar viaje (${viaje?.id || state.selectedTripId})</h2><p>Ingresá los valores reales para calcular el IEV y la liquidación.</p><div class="form-grid"><div class="field"><label>CONSUMO REAL (LTS)</label><input name="combustible" type="number" step="0.1" required></div><div class="field"><label>DISTANCIA REAL (KM)</label><input name="distanciaReal" type="number" step="0.1" required></div><div class="field"><label>FECHA Y HORA</label><input name="finalizadoEn" type="datetime-local" required></div></div><div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">Cancelar</button><button type="submit" class="primary">Confirmar cierre</button></div></form></div>`; }
  return '';
}

function handleAction(action, event) {
  if (action === 'logout') { state.authenticated = false; state.role = null; state.page = 'dashboard'; render(); showToast('Sesión cerrada'); return; }
  if (action === 'notifications') state.modal = 'notifications';
  if (action === 'new-trip') state.modal = 'new-trip';
  if (action === 'cancel-trip' || action === 'finalize-trip') { state.selectedTripId = event?.target?.dataset?.tripId || state.selectedTripId; state.modal = action; }
  if (action === 'confirm-cancel-trip') { cancelarViaje(state.selectedTripId); state.modal = null; showToast('Viaje cancelado'); }
  if (action === 'ai-open') state.modal = 'ai';
  if (action === 'upload-receipt') state.modal = 'receipt';
  if (action === 'close-modal') state.modal = null;
  render();
}

document.addEventListener('click', event => { if (event.target.closest('.admin-profile')) { toggleProfileMenu(); return; } const page = event.target.closest('[data-page]'); const action = event.target.closest('[data-action]'); const filter = event.target.closest('[data-alert-filter]'); if (page) { state.page = page.dataset.page; render(); return; } if (filter) { state.alertFilter = filter.dataset.alertFilter; render(); return; } if (action) handleAction(action.dataset.action, event); });
document.addEventListener('input', event => { const form = event.target.closest('[data-trip-form]'); if (form) updateTripEstimate(form); });
document.addEventListener('submit', event => {
  if (event.target.matches('[data-login-form]')) { event.preventDefault(); const data = new FormData(event.target); const identity = String(data.get('identity')).trim(); const password = String(data.get('password')); const error = event.target.querySelector('[data-login-error]'); if (password !== 'jpzampa2026' || (!identity.includes('@') && !/^\d+$/.test(identity))) { error.textContent = 'Credenciales inválidas.'; return; } state.role = identity.includes('@') ? 'admin' : 'driver'; state.authenticated = true; state.page = state.role === 'admin' ? 'dashboard' : 'driver-home'; render(); return; }
  if (event.target.matches('[data-trip-form]')) { event.preventDefault(); const data = new FormData(event.target); addViaje({ ruta: `${data.get('origen')} → ${data.get('destino')}`, camion: data.get('camion'), fecha: data.get('fecha'), chofer: data.get('chofer'), cliente: data.get('cliente'), tarifa: Number(data.get('tarifa')), distancia: Number(data.get('distancia')) }); state.modal = null; render(); showToast('Viaje guardado correctamente'); }
  if (event.target.matches('[data-finalize-form]')) { event.preventDefault(); const data = new FormData(event.target); finalizarViaje(state.selectedTripId, { combustible: Number(data.get('combustible')), distanciaReal: Number(data.get('distanciaReal')), finalizadoEn: data.get('finalizadoEn') }); state.modal = null; render(); showToast('Viaje finalizado'); }
});
render();
