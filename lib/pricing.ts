import type { Addon, Plan } from './types';

export interface PriceCalculationInput {
  plan?: Plan;
  hours?: number;
  hourlyRate?: number;
  extraControllerFee?: number;
  selectedAddons: { addon: Addon; qty: number }[];
  deliveryAreaName?: string;
  isPeakDate?: boolean;
  depositMode?: 'with_booking' | 'at_handover';
  depositAmount?: number;
}

export interface PriceCalculationResult {
  basePrice: number;
  peakSurcharge: number;
  addonsTotal: number;
  deliveryFee: number;
  rentalTotal: number;
  depositAmount: number;
  grandTotal: number;
  tokenAdvance: number;
  dueNow: number;
  dueAtHandover: number;
  itemizedBreakdown: {
    label: string;
    amount: number;
    description?: string;
  }[];
}

/**
 * OO7 Gaming Pricing Engine:
 * - Base rate: ₹200 / hour by default (configurable in admin settings, minimum 3 hours)
 * - Extra controller: ₹100 each by default (1 included free)
 * - Doorstep delivery: ₹0 FREE across Kolhapur
 * - Security deposit: ₹1,000 (100% refundable upon return)
 * - Token advance: ₹100 UPI upfront to lock slot; balance collected on handover
 */
export function calculatePrice(input: PriceCalculationInput): PriceCalculationResult {
  const {
    plan,
    hours: customHours,
    hourlyRate = 200,
    extraControllerFee = 100,
    selectedAddons,
    deliveryAreaName = 'Rajarampuri',
    isPeakDate = false,
    depositMode = 'with_booking',
    depositAmount = 1000,
  } = input;

  const hours = Math.max(3, customHours || plan?.hours || 3);
  const basePrice = hours * hourlyRate;
  const peakSurcharge = isPeakDate ? Math.round(basePrice * 0.2) : 0;

  let addonsTotal = 0;
  const addonsBreakdown: { label: string; amount: number; description?: string }[] = [];
  for (const item of selectedAddons) {
    if (item.qty > 0) {
      const pricePerUnit = item.addon.id.includes('controller')
        ? extraControllerFee
        : item.addon.price_inr;
      const itemCost = pricePerUnit * item.qty;
      addonsTotal += itemCost;
      addonsBreakdown.push({
        label: `${item.addon.name} (x${item.qty})`,
        amount: itemCost,
        description:
          pricePerUnit === 0 ? 'Complimentary with rental' : `₹${pricePerUnit} per unit`,
      });
    }
  }

  const deliveryFee = 0;
  const rentalTotal = basePrice + peakSurcharge + addonsTotal + deliveryFee;
  const grandTotal = rentalTotal + depositAmount;

  const tokenAdvance = 100;
  const dueNow = tokenAdvance;
  const dueAtHandover = Math.max(0, grandTotal - tokenAdvance);

  const itemizedBreakdown: { label: string; amount: number; description?: string }[] = [
    {
      label: `PS5 Rental (${hours} Hours @ ₹${hourlyRate}/hr)`,
      amount: basePrice,
      description: 'Includes PS5 console, 1 wireless controller, cables & up to 3 games',
    },
  ];

  if (peakSurcharge > 0) {
    itemizedBreakdown.push({
      label: 'Peak Festival Surcharge (+20%)',
      amount: peakSurcharge,
    });
  }

  itemizedBreakdown.push(...addonsBreakdown);

  itemizedBreakdown.push({
    label: `Doorstep Delivery & Setup (${deliveryAreaName || 'Kolhapur'})`,
    amount: 0,
    description: '100% FREE doorstep delivery & return pickup across Kolhapur',
  });

  itemizedBreakdown.push({
    label: 'Refundable Security Deposit',
    amount: depositAmount,
    description:
      depositMode === 'at_handover'
        ? 'Collected at doorstep handover • 100% refundable upon return'
        : '100% refundable immediately upon return inspection',
  });

  return {
    basePrice,
    peakSurcharge,
    addonsTotal,
    deliveryFee,
    rentalTotal,
    depositAmount,
    grandTotal,
    tokenAdvance,
    dueNow,
    dueAtHandover,
    itemizedBreakdown,
  };
}
