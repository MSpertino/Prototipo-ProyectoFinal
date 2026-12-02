import test from 'node:test';
import assert from 'node:assert/strict';
import { addViaje, alertas, calcularIev, calcularLiquidacion, cargarComprobante, estadoFactura, estadoCuenta, finalizarViaje, kmRestantes, reiniciarDemo, store } from '../data/store.js';

test('calcula el IEV con consumo y distancia', () => {
  assert.equal(calcularIev(32, 32, 65, 65), 100);
  assert.equal(calcularIev(42, 28, 150, 100), 50);
});

test('calcula los límites de IEV y aplica el piso en cero', () => {
  assert.equal(calcularIev(32, 32, 65, 65), 100);
  assert.equal(calcularIev(32 * 1.22, 32, 65, 65), 89);
  assert.equal(calcularIev(1000, 1, 1000, 1), 0);
});

test('deriva alertas urgentes, preventivas e informativas', () => {
  const niveles = new Set(alertas().map(alerta => alerta.nivel));
  assert.ok(niveles.has('Urgente'));
  assert.ok(niveles.has('Preventiva'));
  assert.ok(niveles.has('Informativa'));
});

test('bloquea finalizar un viaje con comprobantes sin validar', () => {
  reiniciarDemo();
  const viaje = store.viajes.find(item => item.estado === 'en_curso');
  assert.ok(viaje);
  cargarComprobante({ viajeId: viaje.id, proveedor: 'YPF Autopista', cuit: '30-54668997-9', monto: 100 });
  assert.throws(() => finalizarViaje(viaje.id, { combustible: 100, distanciaReal: viaje.distanciaEstimadaKm }), /validados/);
  assert.equal(viaje.estado, 'en_curso');
  reiniciarDemo();
});

test('rechaza tarifas no positivas y reinicia el dataset', () => {
  assert.throws(() => addViaje({ tarifa: 0, distancia: 10 }), /tarifa/i);
  const original = store.viajes.length;
  store.viajes.pop();
  reiniciarDemo();
  assert.equal(store.viajes.length, original);
});

test('calcula la liquidación sobre el neto sin IVA', () => {
  assert.equal(calcularLiquidacion(121000), 20000);
});

test('deriva los kilómetros restantes para service', () => {
  assert.equal(kmRestantes(store.camiones[0]), 1000);
  assert.equal(kmRestantes(store.camiones[1]), -200);
});

test('deriva factura vencida por fecha y cuenta corriente morosa', () => {
  const factura = { fechaVencimiento: '2026-01-01', estado: 'pendiente' };
  assert.equal(estadoFactura(factura, new Date('2026-02-01')), 'vencida');
  assert.equal(estadoCuenta('Bunge Argentina'), 'Moroso');
  assert.equal(estadoCuenta('Vicentín S.A.I.C.'), 'Al día');
});
