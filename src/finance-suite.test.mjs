import test from 'node:test';
import assert from 'node:assert/strict';
import { match, cents, fixtures, version } from './matching.mjs';
import { rules, freelancer } from './finance.mjs';
import { speechPlan, speechEstimate } from './speech-plan.mjs';
import { estimateAudit } from './vanguard.mjs';
import { triggers, evaluateWorkflow } from './workflows.mjs';
import { destinations, indexFromHash, hashFromIndex } from './navigation.mjs';

test('matching.mjs preserves fixtures, cents parser, and validation rules', () => {
  assert.equal(version, 'Demo-regels v1.0');
  assert.equal(cents('0,05'), 5);
  assert.equal(cents('1200,00'), 120000);
  assert.equal(cents('-5,00'), null);
  assert.equal(cents('abc'), null);

  const results = match(fixtures, cents('0,05'));
  assert.equal(results.length, 4);
  // Row 0 & 3 share F-101 + Voorbeeldverpakking -> duplicate flagged on both
  assert.equal(results[0].state, 'Te beoordelen');
  assert.ok(results[0].reasons.includes('Dubbele factuur bij leverancier'));
  assert.equal(results[1].state, 'Te beoordelen');
  assert.equal(results[1].delta, 3000);
  assert.ok(results[1].reasons.includes('Bedrag buiten tolerantie'));
  assert.equal(results[2].state, 'Te beoordelen');
  assert.ok(results[2].reasons.includes('Inkooporder ontbreekt'));
  assert.equal(results[3].state, 'Te beoordelen');
  assert.ok(results[3].reasons.includes('Dubbele factuur bij leverancier'));

  // Unique clean row matches
  const clean = match(
    [{ id: 'F-200', order: 'PO-200', vendor: 'Leverancier A', expected: '100,00', invoice: '100,04' }],
    5,
  );
  assert.equal(clean[0].state, 'Match');
  assert.equal(clean[0].delta, 4);
});

test('finance.mjs preserves 2026 rates, KOR boundary, and 2027 rejection', () => {
  assert.equal(rules.version, 'NL-btw-2026.12.12');
  assert.equal(rules.korLimit, 20000);

  const res = freelancer({
    rate: 20,
    hours: 1000,
    annualCosts: 1500,
    reserve: 25,
    vat: 21,
    mode: 'inclusive',
    year: 2026,
  });
  assert.ok(res);
  assert.equal(res.turnover, 1652893);
  assert.equal(res.vatAmount, 347107);
  assert.equal(res.operating, 1502893);
  assert.equal(res.reserved, 375723);
  assert.equal(res.usable, 1127170);
  assert.equal(res.hourly, 1127);
  assert.equal(res.korEdge, false);

  // 2027 must return null
  assert.equal(
    freelancer({ rate: 20, hours: 1000, annualCosts: 1500, reserve: 25, vat: 21, mode: 'inclusive', year: 2027 }),
    null,
  );

  // KOR over 20.000 flags korEdge
  const korOver = freelancer({
    rate: 25,
    hours: 1000,
    annualCosts: 0,
    reserve: 25,
    vat: 21,
    mode: 'kor',
    year: 2026,
  });
  assert.equal(korOver.korEdge, true);
  assert.equal(korOver.vatAmount, 0);
});

test('speech-plan.mjs preserves fixed package and overage boundaries', () => {
  assert.deepEqual(speechPlan, { euro: 100, generations: 60, minutes: 120, maxClipMinutes: 4 });
  assert.deepEqual(speechEstimate(40, 90, 1), {
    total: 100,
    remainingGenerations: 20,
    remainingMinutes: 30,
    generationOver: 0,
    minutesOver: 0,
  });
  assert.deepEqual(speechEstimate(70, 150, 2), {
    total: 200,
    remainingGenerations: 0,
    remainingMinutes: 0,
    generationOver: 10,
    minutesOver: 30,
  });
  assert.equal(speechEstimate(40, 90, 0), null);
  assert.equal(speechEstimate(40.5, 90, 1), null);
});

test('vanguard.mjs preserves day rate, fixed/percentage fees, bundle, and retainer math', () => {
  const base = estimateAudit({
    days: 5,
    rate: 175,
    discount: 20,
    fullBundle: false,
    feeMode: 'fixed',
    retainer: false,
    spread: 15,
  });
  assert.equal(base.dayRate, 140000);
  assert.equal(base.gross, 700000);
  assert.equal(base.bundle, 0);
  assert.equal(base.fee, 250000);
  assert.equal(base.retainerDiscount, 0);
  assert.equal(base.estimate, 950000);

  const bundled = estimateAudit({
    days: 5,
    rate: 175,
    discount: 20,
    fullBundle: true,
    feeMode: 'percentage',
    retainer: true,
    spread: 10,
  });
  assert.equal(bundled.bundle, 140000);
  assert.equal(bundled.fee, 67200);
  assert.equal(bundled.retainerDiscount, 62720);
  assert.equal(bundled.estimate, 564480);
});

test('workflows.mjs preserves invoice, cash, and target trigger evaluation', () => {
  assert.deepEqual(Object.keys(triggers), ['invoice', 'cash', 'target']);

  const inv = evaluateWorkflow('invoice', '30,00', '5,00');
  assert.equal(inv.fired, true);
  assert.equal(inv.action, 'Beoordelingstaak klaarzetten');

  const invSafe = evaluateWorkflow('invoice', '4,00', '5,00');
  assert.equal(invSafe.fired, false);

  const cash = evaluateWorkflow('cash', '-6000,00', '2000,00');
  assert.equal(cash.fired, true);
  assert.equal(cash.input, -600000);

  const target = evaluateWorkflow('target', '12000,00', '10000,00');
  assert.equal(target.fired, true);
  assert.equal(evaluateWorkflow('target', '-100,00', '10000,00'), null);
});

test('navigation.mjs maps all seven destinations and deep-link hashes cleanly', () => {
  assert.equal(destinations.length, 7);
  destinations.forEach((dest, idx) => {
    assert.equal(indexFromHash(dest.hash), idx);
    assert.equal(hashFromIndex(idx), dest.hash);
  });
  assert.equal(indexFromHash('#overzicht'), 0);
  assert.equal(indexFromHash('#automatiseringen'), 6);
  assert.equal(indexFromHash('#onbekend'), 0);
});
