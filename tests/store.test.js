import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularIev, calcularLiquidacion, estadoFactura, estadoCuenta, kmRestantes, store } from '../data/store.js';

test('calcula el IEV con consumo y distancia', () => {
  assert.equal(calcularIev(32, 32, 65, 65), 100);
  assert.equal(calcularIev(42, 28, 150, 100), 50);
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
