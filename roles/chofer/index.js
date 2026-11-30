import { store, formatMoney } from '../../data/store.js';

const today = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export function renderDriverView(page) {
  const currentPage = page || 'driver-home';
  const content = currentPage === 'driver-history' ? renderHistoryPage() : currentPage === 'driver-profile' ? renderProfilePage() : renderHomePage();
  return `<div class="driver-screen">${content}${renderBottomNavigation(currentPage)}</div>`;
}

function renderHomePage() {
  const current = store.viajes.find(v => v.estado === 'en curso');
  const assigned = store.viajes.filter(v => v.estado === 'planificado').slice(0, 2);
  return `<div class="driver-welcome"><p class="eyebrow">${today}</p><h1>Mis viajes</h1><p>Hola, Carlos. Estos son tus viajes asignados.</p></div>${current ? renderTripCard(current, 'Viaje en curso') : '<div class="panel empty">No tenés un viaje en curso.</div>'}<div class="upcoming-trips"><div class="driver-section-heading"><h2>Próximos viajes asignados</h2></div>${assigned.map(v => renderTripCard(v, 'Pendiente')).join('') || '<div class="empty">No hay próximos viajes asignados.</div>'}</div>`;
}

function renderTripCard(viaje, label) { return `<article class="panel driver-trip-card"><div class="panel-head"><div><p class="eyebrow">${label}</p><h2 class="panel-title">${viaje.ruta}</h2><p class="panel-sub">${viaje.cliente || 'Cliente pendiente'} · ${viaje.camion || 'Camión pendiente'}</p></div><span class="status ${viaje.estado === 'en curso' ? 'amber' : 'blue'}">${viaje.estado === 'en curso' ? 'En curso' : 'Pendiente'}</span></div></article>`; }

function renderHistoryPage() { const trips = store.viajes.filter(v => v.estado === 'finalizado' || v.estado === 'liquidado'); return `<div class="mobile-page-heading"><p class="eyebrow">Registro del chofer</p><h1>Historial de viajes</h1><p>Consultá tus viajes finalizados y liquidaciones.</p></div><div class="driver-history-list">${trips.map(v => `<article><div><b>${v.ruta}</b><small>${v.fecha || 'Fecha no disponible'}</small><strong>Liquidación: ${formatMoney(v.montoLiquidado || v.liquidacion || 0)}</strong></div><span class="status ${v.estado === 'liquidado' ? 'green' : 'amber'}">${v.estado === 'liquidado' ? 'Pagado' : 'Pendiente'}</span></article>`).join('')}</div>`; }

function renderProfilePage() { const driver = store.choferes.find(c => c.legajo === '1042') || {}; return `<div class="mobile-page-heading profile-heading"><h1>Mi Perfil</h1></div><div class="panel driver-profile-panel"><div class="profile-avatar-large">CG</div><h2>${driver.nombre || 'Carlos Gómez'}</h2><div class="profile-data"><div><small>LEGAJO</small><b>${driver.legajo || '1042'}</b></div><div><small>DNI</small><b>${driver.dni || '38.452.190'}</b></div><div class="profile-divider"></div><div><small>LICENCIA NACIONAL</small><b>${driver.licencia || 'ARG-38452190-B'}</b></div><div><small>TELÉFONO DE CONTACTO</small><b>${driver.telefono || '+54 9 341 582-9011'}</b></div></div><button class="profile-logout" data-action="logout">Cerrar sesión</button></div>`; }

function renderBottomNavigation(page) { const items = [['driver-home', '＋', 'Viajes'], ['driver-history', '◷', 'Historial'], ['driver-profile', '♙', 'Perfil']]; return `<nav class="driver-bottom-nav">${items.map(([id, icon, label]) => `<button class="${page === id ? 'active' : ''}" data-page="${id}"><span>${icon}</span><small>${label}</small></button>`).join('')}</nav>`; }
