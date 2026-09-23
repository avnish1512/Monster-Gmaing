import type { Addon, Plan } from './types';
import { KOLHAPUR_AREAS } from './kolhapur-data';

export interface PriceCalculationInput {
  plan?: Plan;
  hours?: number;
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
 * - Base rate: ₹200 / hour (minimum 3 hours = ₹600)
 * - Extra controller: ₹100 each (1 included free)
 * - Doorstep delivery: ₹0 FREE across Kolhapur
 * - Security deposit: ₹1,000 (100% refundable upon return)
 */
export function calculatePrice(input: PriceCalculationInput): PriceCalculationResult {
  const {
    plan,
    hours: customHours,
    selectedAddons,
    deliveryAreaName = 'Rajarampuri',
    isPeakDate = false,
    depositMode = 'with_booking',
    depositAmount = 1000, // ₹1,000 refundable deposit
  } = input;

  // Hours: default to plan.hours or customHours or minimum 3
  const hours = Math.max(3, customHours || plan?.hours || 3);

  // Rate: ₹200 per hour
  const RATE_PER_HOUR = 200;
  const basePrice = hours * RATE_PER_HOUR;

  // Peak surcharge: 0 by default, or 20% on festive match days if configured
  const peakSurcharge = isPeakDate ? Math.round(basePrice * 0.20) : 0;

  // Add-ons calculation (Controller is ₹100 each, HDMI is Free)
  let addonsTotal = 0;
  const addonsBreakdown: { label: string; amount: number; description?: string }[] = [];
  for (const item of selectedAddons) {
    if (item.qty > 0) {
      const pricePerUnit = item.addon.id.includes('controller') ? 100 : item.addon.price_inr;
      const itemCost = pricePerUnit * item.qty;
      addonsTotal += itemCost;
      addonsBreakdown.push({
        label: `${item.addon.name} (x${item.qty})`,
        amount: itemCost,
        description: `₹${pricePerUnit} per extra controller`,
      });
    }
  }

  // Delivery fee: ₹0 FREE DELIVERY for all of Kolhapur!
  const deliveryFee = 0;

  // Rental total
  const rentalTotal = basePrice + peakSurcharge + addonsTotal + deliveryFee;
  const grandTotal = rentalTotal + depositAmount;

  // ₹100 Booking Token Advance: Customer pays ₹100 now to reserve the slot,
  // and the remaining balance is paid at doorstep delivery!
  const tokenAdvance = 100;
  const dueNow = tokenAdvance;
  const dueAtHandover = Math.max(0, grandTotal - tokenAdvance);

  const itemizedBreakdown: { label: string; amount: number; description?: string }[] = [
    {
      label: `PS5 Rental (${hours} Hours @ ₹200/hr)`,
      amount: basePrice,
      description: `Includes PS5 console, 1 DualSense controller, cables & 3 games`,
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
    description: 'FREE doorstep delivery across Kolhapur',
  });

  itemizedBreakdown.push({
    label: 'Refundable Security Deposit',
    amount: depositAmount,
    description: '100% refundable upon console return inspection',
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
