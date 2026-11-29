import type { Booking, ConsoleFleet, Plan } from './types';

export interface DaySlot {
  timeStr: string;
  hour24: number;
  startDate: Date;
  endDate: Date;
  isAvailable: boolean;
  reason?: string;
  assignedConsoleId?: string;
}

export type DayStatus = 'available' | 'limited' | 'fully_booked' | 'closed';

export interface MonthDayStatus {
  dateStr: string; // YYYY-MM-DD
  status: DayStatus;
  availableSlotCount: number;
  totalSlotCount: number;
  isPeak?: boolean;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Checks if two time intervals overlap (including buffer)
 */
export function intervalsOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean {
  return startA < endB && endA > startB;
}

/**
 * Generates all time slots for a given day and plan duration,
 * testing them against active consoles, existing bookings, blocked dates, and buffer times.
 */
export function calculateDaySlots(
  date: Date,
  plan: Plan,
  existingBookings: Booking[],
  consoles: ConsoleFleet[],
  bufferMinutes: number = 60,
  deliveryStartHour: number = 10,
  deliveryEndHour: number = 20,
  now: Date = new Date(),
  blockedDates: string[] = []
): DaySlot[] {
  const activeConsoles = consoles.filter((c) => c.status === 'active');
  const slots: DaySlot[] = [];

  if (activeConsoles.length === 0) {
    return [];
  }

  const dateStr = formatDateKey(date);
  if (blockedDates.includes(dateStr)) {
    return [];
  }

  for (let hour = deliveryStartHour; hour <= deliveryEndHour; hour++) {
    const slotStart = new Date(date);
    slotStart.setHours(hour, 0, 0, 0);

    const slotEnd = new Date(slotStart.getTime() + plan.hours * 60 * 60 * 1000);
    const holdStart = new Date(slotStart.getTime() - bufferMinutes * 60 * 1000);
    const holdEnd = new Date(slotEnd.getTime() + bufferMinutes * 60 * 1000);

    const formattedTime = slotStart.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const diffHoursFromNow = (slotStart.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (diffHoursFromNow < 3) {
      slots.push({
        timeStr: formattedTime,
        hour24: hour,
        startDate: slotStart,
        endDate: slotEnd,
        isAvailable: false,
        reason: 'Requires at least 3 hours advance notice',
      });
      continue;
    }

    let assignedConsoleId: string | undefined;

    for (const consoleUnit of activeConsoles) {
      const consoleBookings = existingBookings.filter(
        (b) =>
          b.console_id === consoleUnit.id &&
          ['pending_payment', 'payment_submitted', 'confirmed', 'delivered'].includes(b.status)
      );

      const hasConflict = consoleBookings.some((b) => {
        const bHoldStart = new Date(
          b.hold_start || new Date(new Date(b.start_at).getTime() - bufferMinutes * 60000)
        );
        const bHoldEnd = new Date(
          b.hold_end || new Date(new Date(b.end_at).getTime() + bufferMinutes * 60000)
        );
        return intervalsOverlap(holdStart, holdEnd, bHoldStart, bHoldEnd);
      });

      if (!hasConflict) {
        assignedConsoleId = consoleUnit.id;
        break;
      }
    }

    slots.push({
      timeStr: formattedTime,
      hour24: hour,
      startDate: slotStart,
      endDate: slotEnd,
      isAvailable: !!assignedConsoleId,
      reason: assignedConsoleId ? undefined : 'All consoles booked or in buffer cleaning',
      assignedConsoleId,
    });
  }

  return slots;
}

/**
 * Calculates month-level availability status for the calendar month view
 */
export function calculateMonthOverview(
  year: number,
  month: number,
  plan: Plan,
  existingBookings: Booking[],
  consoles: ConsoleFleet[],
  blockedDates: string[] = [],
  peakDates: string[] = [],
  now: Date = new Date(),
  bufferMinutes: number = 60,
  deliveryStartHour: number = 10,
  deliveryEndHour: number = 20,
  maxAdvanceDays: number = 30
): Record<string, MonthDayStatus> {
  const result: Record<string, MonthDayStatus> = {};
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const maxDate = new Date(startOfToday.getTime() + maxAdvanceDays * 24 * 60 * 60 * 1000);

  for (let day = 1; day <= daysInMonth; day++) {
    const dayDate = new Date(year, month, day);
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const isPast = dayDate < startOfToday;
    const isBeyondMax = dayDate > maxDate;
    const isPeak = peakDates.includes(dateStr);

    if (isPast || isBeyondMax || blockedDates.includes(dateStr)) {
      result[dateStr] = {
        dateStr,
        status: 'closed',
        availableSlotCount: 0,
        totalSlotCount: 0,
        isPeak,
      };
      continue;
    }

    const daySlots = calculateDaySlots(
      dayDate,
      plan,
      existingBookings,
      consoles,
      bufferMinutes,
      deliveryStartHour,
      deliveryEndHour,
      now,
      blockedDates
    );

    const total = daySlots.length;
    const available = daySlots.filter((s) => s.isAvailable).length;

    let status: DayStatus = 'available';
    if (available === 0 || total === 0) {
      status = 'fully_booked';
    } else if (available / total <= 0.3) {
      status = 'limited';
    }

    result[dateStr] = {
      dateStr,
      status,
      availableSlotCount: available,
      totalSlotCount: total,
      isPeak,
    };
  }

  return result;
}
