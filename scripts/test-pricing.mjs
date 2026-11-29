import assert from 'node:assert/strict';
import { calculatePrice } from '../lib/pricing.ts';
import {
  calculateDaySlots,
  calculateMonthOverview,
  formatDateKey,
} from '../lib/availability.ts';

console.log('Running OO7 Gaming Pricing & Availability Engine Verification...\n');

const extraControllerAddon = {
  id: 'addon-extra-controller',
  name: 'Extra DualSense Wireless Controller',
  price_inr: 100,
  is_active: true,
};

// 1. Default 3h session pricing (₹200/hr, ₹100 token advance, ₹1,000 refundable deposit, free delivery)
const p1 = calculatePrice({
  hours: 3,
  selectedAddons: [],
  deliveryAreaName: 'Rajarampuri',
  depositAmount: 1000,
});
assert.equal(p1.basePrice, 600);
assert.equal(p1.addonsTotal, 0);
assert.equal(p1.deliveryFee, 0);
assert.equal(p1.rentalTotal, 600);
assert.equal(p1.depositAmount, 1000);
assert.equal(p1.grandTotal, 1600);
assert.equal(p1.tokenAdvance, 100);
assert.equal(p1.dueNow, 100);
assert.equal(p1.dueAtHandover, 1500);
console.log('✓ PASS: 3h base (₹600) + deposit (₹1000) -> ₹100 due now, ₹1500 at handover');

// 2. 6h session + 2 extra controllers
const p2 = calculatePrice({
  hours: 6,
  selectedAddons: [{ addon: extraControllerAddon, qty: 2 }],
  deliveryAreaName: 'Tarabai Park',
  depositAmount: 1000,
});
assert.equal(p2.basePrice, 1200);
assert.equal(p2.addonsTotal, 200);
assert.equal(p2.rentalTotal, 1400);
assert.equal(p2.grandTotal, 2400);
assert.equal(p2.dueNow, 100);
assert.equal(p2.dueAtHandover, 2300);
console.log('✓ PASS: 6h (₹1200) + 2 controllers (₹200) + deposit -> ₹2400 total (₹100 advance)');

// 3. Peak date (+20%) + custom admin rates + minimum 3h clamp
const p3 = calculatePrice({
  hours: 1, // should clamp to 3
  hourlyRate: 250,
  extraControllerFee: 150,
  isPeakDate: true,
  selectedAddons: [{ addon: extraControllerAddon, qty: 1 }],
  depositAmount: 1000,
});
assert.equal(p3.basePrice, 750);
assert.equal(p3.peakSurcharge, 150);
assert.equal(p3.addonsTotal, 150);
assert.equal(p3.rentalTotal, 1050);
assert.equal(p3.grandTotal, 2050);
assert.equal(p3.dueAtHandover, 1950);
console.log('✓ PASS: Min 3h clamp + custom rate override + 20% peak surcharge');

// 4. Availability engine: 3h same-day advance rule + 60m buffer + maintenance unit skip + blockedDates
const plan3h = {
  id: 'plan-3h',
  name: '3 Hours',
  tier: 'standard',
  hours: 3,
  price_inr: 600,
  description: '3h',
  is_active: true,
};

const fleet = [
  { id: 'c1', name: 'Unit 01', serial_tag: 'OO7-01', status: 'active' },
  { id: 'c2', name: 'Unit 02', serial_tag: 'OO7-02', status: 'active' },
  { id: 'c3', name: 'Unit 03', serial_tag: 'OO7-03', status: 'maintenance' },
];

const targetDay = new Date(2026, 11, 5); // Dec 5, 2026 (local)
const nowMorning = new Date(2026, 11, 5, 9, 30, 0, 0);

// 09:30 -> 10:00, 11:00, 12:00 are < 3h ahead; 13:00 is 3.5h ahead
const morningSlots = calculateDaySlots(targetDay, plan3h, [], fleet, 60, 10, 20, nowMorning, []);
const slot12 = morningSlots.find((s) => s.hour24 === 12);
const slot13 = morningSlots.find((s) => s.hour24 === 13);
assert.equal(slot12?.isAvailable, false);
assert.equal(slot12?.reason, 'Requires at least 3 hours advance notice');
assert.equal(slot13?.isAvailable, true);
assert.equal(slot13?.assignedConsoleId, 'c1');
console.log('✓ PASS: Same-day 3h cutoff blocks <3h slots and enables >=3h slots');

// Conflicting bookings on BOTH active consoles from 14:00-17:00 (hold 13:00-18:00)
const makeBooking = (id, consoleId) => ({
  id,
  code: id,
  customer_id: 'cust-1',
  customer_name: 'Test',
  customer_phone: '9876543210',
  console_id: consoleId,
  plan_name: '3 Hours',
  plan_tier: 'standard',
  plan_hours: 3,
  start_at: new Date(2026, 11, 5, 14, 0, 0).toISOString(),
  end_at: new Date(2026, 11, 5, 17, 0, 0).toISOString(),
  hold_start: new Date(2026, 11, 5, 13, 0, 0).toISOString(),
  hold_end: new Date(2026, 11, 5, 18, 0, 0).toISOString(),
  delivery_area: 'Rajarampuri',
  address: 'Test',
  pincode: '416008',
  status: 'confirmed',
  base_price_inr: 600,
  peak_surcharge_inr: 0,
  addons_price_inr: 0,
  delivery_fee_inr: 0,
  total_inr: 600,
  deposit_inr: 1000,
  balance_due_inr: 1500,
  created_at: nowMorning.toISOString(),
});

const conflictSlots = calculateDaySlots(
  targetDay,
  plan3h,
  [makeBooking('b1', 'c1'), makeBooking('b2', 'c2')],
  fleet,
  60,
  10,
  20,
  new Date(2026, 11, 4, 12, 0, 0),
  []
);
const s14 = conflictSlots.find((s) => s.hour24 === 14);
const s18 = conflictSlots.find((s) => s.hour24 === 18); // holdStart 17:00 overlaps 18:00 holdEnd
const s19 = conflictSlots.find((s) => s.hour24 === 19); // holdStart 18:00 touches holdEnd 18:00 -> open
assert.equal(s14?.isAvailable, false);
assert.equal(s18?.isAvailable, false);
assert.equal(s19?.isAvailable, true);
assert.notEqual(s19?.assignedConsoleId, 'c3'); // maintenance console must never be assigned
console.log('✓ PASS: 60m buffer boundary & maintenance unit exclusion verified');

// Blocked date check in DaySlots + MonthOverview
const blockedKey = formatDateKey(targetDay);
const blockedSlots = calculateDaySlots(
  targetDay,
  plan3h,
  [],
  fleet,
  60,
  10,
  20,
  new Date(2026, 11, 4, 12, 0, 0),
  [blockedKey]
);
assert.equal(blockedSlots.length, 0);

const monthMap = calculateMonthOverview(
  2026,
  11,
  plan3h,
  [],
  fleet,
  [blockedKey],
  ['2026-12-06'],
  new Date(2026, 11, 4, 12, 0, 0),
  60,
  10,
  20,
  30
);
assert.equal(monthMap[blockedKey]?.status, 'closed');
assert.equal(monthMap['2026-12-06']?.isPeak, true);
assert.equal(monthMap['2026-12-06']?.status, 'available');
console.log('✓ PASS: Blocked dates close day slots & mark calendar closed; peak flags preserved');

console.log('\nAll OO7 Gaming engine checks PASSED!');
