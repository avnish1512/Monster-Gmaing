// Verification runner for OO7 Gaming Pricing Engine
function calculatePrice({
  hours = 3,
  extraControllers = 0,
  depositMode = 'with_booking',
  depositAmount = 1000,
}) {
  const actualHours = Math.max(3, hours);
  const basePrice = actualHours * 200; // ₹200/hr
  const addonsTotal = extraControllers * 100; // ₹100 per extra controller
  const deliveryFee = 0; // Free delivery
  const rentalTotal = basePrice + addonsTotal + deliveryFee;
  const dueNow = depositMode === 'with_booking' ? rentalTotal + depositAmount : rentalTotal;

  return {
    basePrice,
    addonsTotal,
    deliveryFee,
    rentalTotal,
    depositAmount,
    dueNow,
  };
}

console.log('Testing OO7 Gaming Pricing Logic...');

// Test 1: Base 3 hours, 0 extra controllers, deposit with booking
const res1 = calculatePrice({ hours: 3, extraControllers: 0 });
if (res1.basePrice === 600 && res1.deliveryFee === 0 && res1.depositAmount === 1000 && res1.dueNow === 1600) {
  console.log('✓ PASS: 3 Hours (600) + Free Delivery (0) + Deposit (1000) = 1600 due now');
} else {
  console.error('FAIL Test 1', res1);
  process.exit(1);
}

// Test 2: 6 hours, 2 extra controllers (₹200)
const res2 = calculatePrice({ hours: 6, extraControllers: 2 });
if (res2.basePrice === 1200 && res2.addonsTotal === 200 && res2.rentalTotal === 1400 && res2.dueNow === 2400) {
  console.log('✓ PASS: 6 Hours (1200) + 2 Controllers (200) + Deposit (1000) = 2400 due now');
} else {
  console.error('FAIL Test 2', res2);
  process.exit(1);
}

// Test 3: 24 hours marathon, 1 extra controller (₹100)
const res3 = calculatePrice({ hours: 24, extraControllers: 1 });
if (res3.basePrice === 4800 && res3.addonsTotal === 100 && res3.rentalTotal === 4900 && res3.dueNow === 5900) {
  console.log('✓ PASS: 24 Hours (4800) + 1 Controller (100) + Deposit (1000) = 5900 due now');
} else {
  console.error('FAIL Test 3', res3);
  process.exit(1);
}

console.log('\nAll OO7 Gaming pricing tests PASSED successfully!');
