// Standalone verification script for pricing calculation
const { calculatePrice } = require('../lib/pricing.ts');

const samplePlan = {
  id: 'std-3h',
  tier: 'standard',
  hours: 3,
  price_inr: 450,
  is_active: true,
};

const sampleAddon = {
  id: 'addon-controller',
  name: 'Extra DualSense Controller',
  price_inr: 50,
  max_qty: 2,
  is_active: true,
};

console.log('--- TEST 1: Standard 3H city delivery, 1 controller, deposit with booking ---');
const res1 = calculatePrice({
  plan: samplePlan,
  selectedAddons: [{ addon: sampleAddon, qty: 1 }],
  deliveryAreaName: 'Rajarampuri',
  isPeakDate: false,
  depositMode: 'with_booking',
  depositAmount: 3000,
});
console.log('Base:', res1.basePrice, '(expected 450)');
console.log('Addons:', res1.addonsTotal, '(expected 50)');
console.log('Delivery:', res1.deliveryFee, '(expected 50)');
console.log('Rental Total:', res1.rentalTotal, '(expected 550)');
console.log('Due Now:', res1.dueNow, '(expected 3550)');
if (res1.rentalTotal === 550 && res1.dueNow === 3550) {
  console.log('✓ TEST 1 PASSED');
} else {
  console.error('✗ TEST 1 FAILED');
  process.exit(1);
}

console.log('\n--- TEST 2: Peak date (+20%) and Outskirts delivery (Atigre: 100) ---');
const res2 = calculatePrice({
  plan: samplePlan,
  selectedAddons: [],
  deliveryAreaName: 'Atigre',
  isPeakDate: true,
  depositMode: 'at_handover',
  depositAmount: 3000,
});
console.log('Base:', res2.basePrice, '(expected 450)');
console.log('Peak surcharge:', res2.peakSurcharge, '(expected 90 = 20% of 450)');
console.log('Delivery:', res2.deliveryFee, '(expected 100)');
console.log('Rental Total:', res2.rentalTotal, '(expected 640)');
console.log('Due Now:', res2.dueNow, '(expected 640)');
console.log('Due At Handover:', res2.dueAtHandover, '(expected 3000)');
if (res2.peakSurcharge === 90 && res2.deliveryFee === 100 && res2.rentalTotal === 640 && res2.dueNow === 640) {
  console.log('✓ TEST 2 PASSED');
} else {
  console.error('✗ TEST 2 FAILED');
  process.exit(1);
}
