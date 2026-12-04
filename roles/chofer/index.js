import { formatFecha, formatMoney, store } from '../../data/store.js';

const today = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
const driverLegajo = '1042';
let historyPeriod = 'all';
export function setHistoryPeriod(period) { historyPeriod = period; }

export function renderDriverView(page) {
  const currentPage = page || 'driver-home';
  const content = currentPage === 'driver-history' ? renderHistoryPageNew() : currentPage === 'driver-profile' ? renderProfilePage() : renderHomePage();
  return `<div class="driver-screen">${content}${renderBottomNavigation(currentPage)}</div>`;
}

function currentDriver() { return store.choferes.find(driver => driver.legajo === driverLegajo) || {}; }
function driverTrips() { const driver = currentDriver(); return store.viajes.filter(trip => trip.chofer === driver.nombre || trip.choferId === driver.legajo || (driver.legajo === '1042' && trip.chofer?.includes('Carlos'))); }
function statusLabel(status) { return status === 'en_curso' ? 'En curso' : status === 'planificado' ? 'Pendiente' : status === 'liquidado' ? 'Pagado' : 'Pendiente'; }
function estimatedTravelTime(trip) { const hours = Math.max(1, Math.ceil(Number(trip.distanciaEstimadaKm || 0) / 60)); return `${hours} h aprox.`; } // SUPUESTO DE PROTOTIPO: promedio de 60 km/h.

function renderHomePage() {
  const trips = driverTrips();
  const current = trips.find(trip => trip.estado === 'en_curso');
  const assigned = trips.filter(trip => trip.estado === 'planificado').slice(0, 3);
  return `<div class="driver-welcome"><div><p class="eyebrow">${today}</p><h1>Mis viajes</h1><p>Hola, Carlos. Consulta tus viajes asignados.</p></div></div>${current ? renderTripCard(current, 'Viaje en curso') : '<div class="panel empty">No tenés un viaje en curso.</div>'}<div class="upcoming-trips"><div class="driver-section-heading"><h2>Próximos viajes asignados</h2></div>${assigned.map(trip => renderTripCard(trip, 'Pendiente')).join('') || '<div class="empty">No hay próximos viajes asignados.</div>'}</div>`;
}

function renderTripCard(trip, label) { return `<article class="panel driver-trip-card"><div class="panel-head"><div><p class="eyebrow">${label}</p><h2 class="panel-title">${trip.ruta}</h2><p class="panel-sub"><b>Fecha de viaje:</b> ${formatFecha(trip.fecha)}</p><p class="panel-sub">${trip.cliente || 'Cliente pendiente'} · ${trip.camion || 'Camion pendiente'}</p><p class="panel-sub">Tiempo estimado de viaje (ida): ${estimatedTravelTime(trip)}</p></div><span class="status ${trip.estado === 'en_curso' ? 'amber' : 'blue'}">${statusLabel(trip.estado)}</span></div></article>`; }

function renderHistoryPage() { const trips = driverTrips().filter(trip => ['finalizado', 'liquidado'].includes(trip.estado)); return `<div class="mobile-page-heading"><p class="eyebrow">Registro del chofer</p><h1>Historial de viajes</h1><p>Consulta tus viajes finalizados y liquidaciones.</p></div><div class="driver-history-list">${trips.map(trip => `<article><div><b>${trip.ruta.replaceAll('->', '→')}</b><small>${formatFecha(trip.fecha)}</small><strong>Liquidación: ${formatMoney(trip.montoLiquidado || trip.liquidacion || 0)}</strong></div><span class="status ${trip.estado === 'liquidado' ? 'green' : 'amber'}">${statusLabel(trip.estado)}</span></article>`).join('') || '<div class="empty">No hay viajes finalizados.</div>'}</div>`; }

function renderProfilePage() { const driver = currentDriver(); return `<div class="mobile-page-heading profile-heading"><h1>Mi Perfil</h1></div><div class="panel driver-profile-panel"><div class="profile-avatar-large">CG</div><h2>${driver.nombre || 'Carlos Gómez'}</h2><div class="profile-data"><div><small>LEGAJO</small><b>${driver.legajo || driverLegajo}</b></div><div><small>DNI</small><b>${driver.dni || '38.452.190'}</b></div><div class="profile-divider"></div><div><small>LICENCIA NACIONAL</small><b>${driver.licencia || 'ARG-38452190-B'}</b></div><div><small>TELÉFONO DE CONTACTO</small><b>${driver.telefono || '+54 9 341 582-9011'}</b></div></div><button class="profile-logout" data-action="logout">Cerrar sesión</button></div>`; }

function renderBottomNavigation(page) { const items = [['driver-home', '+', 'Viajes'], ['driver-history', '◷', 'Historial'], ['driver-profile', '○', 'Perfil']]; return `<nav class="driver-bottom-nav">${items.map(([id, icon, label]) => `<button class="${page === id ? 'active' : ''}" data-page="${id}"><span>${icon}</span><small>${label}</small></button>`).join('')}</nav>`; }
function renderHistoryPageNew() { const now = new Date(); const limit = historyPeriod === 'all' ? 0 : historyPeriod === '30' ? 30 : 90; const trips = driverTrips().filter(trip => ['finalizado', 'liquidado'].includes(trip.estado)).filter(trip => !limit || (now - new Date(`${trip.fecha}T12:00:00`)) / 86400000 <= limit); const paid = trips.filter(trip => store.liquidaciones.find(item => item.viajeId === trip.id)?.estado === 'pagada').reduce((sum, trip) => sum + Number(trip.montoLiquidado || 0), 0); const pending = trips.filter(trip => store.liquidaciones.find(item => item.viajeId === trip.id)?.estado !== 'pagada').reduce((sum, trip) => sum + Number(trip.montoLiquidado || 0), 0); return `<div class="mobile-page-heading"><p class="eyebrow">Registro del chofer</p><h1>Historial de viajes</h1><p>Consulta tus viajes finalizados y liquidaciones.</p></div><div class="driver-history-summary"><b>Pagado: ${formatMoney(paid)}</b><b>Pendiente de cobro: ${formatMoney(pending)}</b></div><div class="driver-period-filter"><button data-driver-period="30" class="${historyPeriod === '30' ? 'active' : ''}">30 días</button><button data-driver-period="90" class="${historyPeriod === '90' ? 'active' : ''}">90 días</button><button data-driver-period="all" class="${historyPeriod === 'all' ? 'active' : ''}">Todo</button></div><div class="driver-history-list">${trips.map(trip => { const liquidacion = store.liquidaciones.find(item => item.viajeId === trip.id); const paidStatus = liquidacion?.estado === 'pagada'; return `<article><div><b>${trip.ruta.replaceAll('->', '→')}</b><small>${formatFecha(trip.fecha)}</small><strong>Liquidación: ${formatMoney(trip.montoLiquidado || 0)}</strong></div><span class="status ${paidStatus ? 'green' : 'amber'}">${paidStatus ? 'Pagada' : 'Pendiente'}</span></article>`; }).join('') || '<div class="empty">No hay viajes para este período.</div>'}</div>`; }
