import { store } from './data/store.js';

const ocrTickets = [
  { proveedor: 'YPF Autopista', cuit: '30-54668997-9', monto: 45800 },
  { proveedor: 'Shell Estación Ruta 9', cuit: '30-50123456-7', monto: 52300 },
  { proveedor: 'Axion Energy', cuit: '30-67890123-4', monto: 39750 },
  { proveedor: 'YPF Autopista', cuit: '30-54668997-9', monto: 61200 },
];
let ocrIndex = 0;
function normalizeDemoText() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    node.nodeValue = node.nodeValue.replace(/\bV-(\d{3})\b/g, '#$1').replace(/en 3 días/g, 'en 2 días').replace(/Ã—/g, '×');
  }
  document.querySelectorAll('.ai-message, .ai-bubble, [data-ai-message]').forEach(node => {
    if (!node.textContent.toLowerCase().includes('mejor iev') || !node.textContent.toLowerCase().includes('camión')) return;
    const groups = [...new Set(store.viajes.filter(v => Number.isFinite(v.iev)).map(v => v.camion))].map(camion => { const values = store.viajes.filter(v => v.camion === camion && Number.isFinite(v.iev)).map(v => v.iev); return { camion, value: values.reduce((a, b) => a + b, 0) / values.length }; }).sort((a, b) => b.value - a.value);
    if (groups[0]) node.textContent = `El camión con mejor IEV promedio es ${groups[0].camion}, con ${Math.round(groups[0].value)} puntos.`;
  });
  document.querySelectorAll('.mini-bar').forEach(bar => {
    const amount = Number((bar.querySelector('b')?.textContent || '').replace(/[^0-9-]/g, ''));
    const max = Math.max(...[...document.querySelectorAll('.mini-bar b')].map(item => Number((item.textContent || '').replace(/[^0-9-]/g, ''))), 1);
    const fill = bar.querySelector('i');
    if (fill) { fill.style.height = `${Math.max(4, Math.round(Math.abs(amount) / max * 100))}%`; }
  });
  document.querySelectorAll('[data-action="trip-result"]').forEach(button => {
    const iev = Number(button.textContent.match(/IEV:\s*(\d+)/)?.[1]);
    button.classList.toggle('iev-critical', iev < 40);
    button.classList.toggle('iev-ok', Number.isFinite(iev) && iev >= 40);
  });
}
new MutationObserver(normalizeDemoText).observe(document.body, { childList: true, subtree: true });
setTimeout(normalizeDemoText, 0);
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action="simulate-photo"]');
  if (!button) return;
  const ticket = ocrTickets[ocrIndex++ % ocrTickets.length];
  setTimeout(() => { const form = document.querySelector('[data-receipt-form]'); if (!form) return; for (const [name, value] of Object.entries(ticket)) { const input = form.querySelector(`[name="${name}"]`); if (input) input.value = value; } }, 0);
});
