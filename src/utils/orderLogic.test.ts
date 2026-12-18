import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  calculateOrderPricing,
  FLAVOUR_PRESETS,
  resolveInitialPaymentMetadata,
  validateOrderForm,
} from './orderLogic';

test('calculateOrderPricing computes official RM39, RM70, RM90 packages accurately', () => {
  const p1 = calculateOrderPricing(1, 0);
  assert.equal(p1.totalBoxes, 1);
  assert.equal(p1.totalPrice, 39);
  assert.equal(p1.requiresAdminQuote, false);
  assert.equal(p1.flavourSummary, '1 Coffee');

  const p2 = calculateOrderPricing(1, 1);
  assert.equal(p2.totalBoxes, 2);
  assert.equal(p2.totalPrice, 70);
  assert.equal(p2.requiresAdminQuote, false);
  assert.equal(p2.flavourSummary, '1 Coffee + 1 Choco');

  const p3 = calculateOrderPricing(2, 1);
  assert.equal(p3.totalBoxes, 3);
  assert.equal(p3.totalPrice, 90);
  assert.equal(p3.packageBadge, 'PALING JIMAT');
  assert.equal(p3.unitPrice, 30);
  assert.equal(p3.requiresAdminQuote, false);
});

test('calculateOrderPricing requires admin quote for 4 or more boxes without fabricating price', () => {
  const p4 = calculateOrderPricing(2, 2);
  assert.equal(p4.totalBoxes, 4);
  assert.equal(p4.totalPrice, null);
  assert.equal(p4.requiresAdminQuote, true);

  const p0 = calculateOrderPricing(0, 0);
  assert.equal(p0.totalBoxes, 0);
  assert.equal(p0.totalPrice, null);
});

test('all 9 flavour presets match expected box totals', () => {
  assert.equal(FLAVOUR_PRESETS.length, 9);
  for (const preset of FLAVOUR_PRESETS) {
    assert.equal(preset.coffeeQty + preset.chocoQty, preset.boxCount);
  }
});

test('resolveInitialPaymentMetadata never initializes a public order as Paid', () => {
  assert.deepEqual(resolveInitialPaymentMetadata('Online Payment (FPX / Kad)', 'toyyibpay'), {
    paymentProvider: 'toyyibpay',
    paymentStatus: 'Pending Payment',
  });
  assert.deepEqual(resolveInitialPaymentMetadata('Bank Transfer / DuitNow QR', 'stripe'), {
    paymentProvider: 'manual_bank',
    paymentStatus: 'Awaiting Slip Verification',
  });
  assert.deepEqual(resolveInitialPaymentMetadata('COD', 'toyyibpay'), {
    paymentProvider: 'cod',
    paymentStatus: 'COD Pending Delivery',
  });
});

test('validateOrderForm catches missing fields and accepts valid Malaysian order input', () => {
  const invalid = validateOrderForm({
    customerName: '',
    phone: '123',
    address: 'No 1',
    state: '',
    postcode: '12',
    coffeeQty: 0,
    chocoQty: 0,
    deliveryMethod: 'COD',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.state);
  assert.ok(invalid.errors.postcode);
  assert.ok(invalid.errors.quantity);

  const valid = validateOrderForm({
    customerName: 'Aina Sofea',
    phone: '012-3456789',
    address: 'No 14 Jalan Kenanga, Seksyen 7',
    state: 'Selangor',
    postcode: '40000',
    coffeeQty: 2,
    chocoQty: 1,
    deliveryMethod: 'COD',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppOrderUrl encodes full template including payment method to 601126077607', () => {
  const input = {
    customerName: 'Aina Sofea',
    phone: '0123456789',
    address: 'No 14 Jalan Kenanga',
    state: 'Selangor',
    postcode: '40000',
    coffeeQty: 1,
    chocoQty: 2,
    deliveryMethod: 'Pos / Kurier' as const,
    paymentMethod: 'Online Payment (FPX / Kad)' as const,
    paymentReference: 'TP-BILL-9981',
  };
  const pricing = calculateOrderPricing(1, 2);
  const msg = buildWhatsAppOrderMessage(input, pricing, 'IC-261215-ABCD');
  assert.match(msg, /ASSALAMUALAIKUM, SAYA NAK ORDER INCH-CUT\./);
  assert.match(msg, /Pilihan Perisa: 1 Coffee \+ 2 Choco/);
  assert.match(msg, /Jumlah Harga: RM90/);
  assert.match(msg, /Kaedah Pembayaran: Online Payment \(FPX \/ Kad\)/);
  assert.match(msg, /Rujukan Bayaran: TP-BILL-9981/);

  const url = buildWhatsAppOrderUrl(input, pricing, 'IC-261215-ABCD');
  assert.ok(url.startsWith('https://wa.me/601126077607?text='));
  assert.ok(url.includes(encodeURIComponent('ASSALAMUALAIKUM, SAYA NAK ORDER INCH-CUT.')));
});
