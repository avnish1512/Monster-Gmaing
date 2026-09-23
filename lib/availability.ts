import { Booking, ConsoleFleet, Plan } from './types';

export interface DaySlot {
  timeStr: string;      // e.g. "10:00 AM"
  hour24: number;       // 10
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
 * testing them against active consoles, existing bookings, and buffer times.
 */
export function calculateDaySlots(
  date: Date,
  plan: Plan,
  existingBookings: Booking[],
  consoles: ConsoleFleet[],
  bufferMinutes: number = 60,
  deliveryStartHour: number = 10,
  deliveryEndHour: number = 20,
  now: Date = new Date()
): DaySlot[] {
  const activeConsoles = consoles.filter((c) => c.status === 'active');
  const slots: DaySlot[] = [];

  // If no consoles active, all closed
  if (activeConsoles.length === 0) {
    return [];
  }

  // Generate slots on the hour: 10:00, 11:00, ..., 20:00
  for (let hour = deliveryStartHour; hour <= deliveryEndHour; hour++) {
    const slotStart = new Date(date);
    slotStart.setHours(hour, 0, 0, 0);

    const slotEnd = new Date(slotStart.getTime() + plan.hours * 60 * 60 * 1000);

    // Buffer range: [slotStart - buffer, slotEnd + buffer]
    const holdStart = new Date(slotStart.getTime() - bufferMinutes * 60 * 1000);
    const holdEnd = new Date(slotEnd.getTime() + bufferMinutes * 60 * 1000);

    const formattedTime = slotStart.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    // Check same-day constraint: Must be at least 3 hours from now if today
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

    // Check console availability
    // Find an active console that has NO overlapping booking (including buffer)
    let assignedConsoleId: string | undefined = undefined;

    for (const consoleUnit of activeConsoles) {
      const consoleBookings = existingBookings.filter(
        (b) =>
          b.console_id === consoleUnit.id &&
          ['pending_payment', 'payment_submitted', 'confirmed', 'delivered'].includes(b.status)
      );

      const hasConflict = consoleBookings.some((b) => {
        const bHoldStart = new Date(b.hold_start || new Date(new Date(b.start_at).getTime() - bufferMinutes * 60000));
        const bHoldEnd = new Date(b.hold_end || new Date(new Date(b.end_at).getTime() + bufferMinutes * 60000));
        return intervalsOverlap(holdStart, holdEnd, bHoldStart, bHoldEnd);
      });

      if (!hasConflict) {
        assignedConsoleId = consoleUnit.id;
        break; // found a free console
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
  month: number, // 0-indexed
  plan: Plan,
  existingBookings: Booking[],
  consoles: ConsoleFleet[],
  blockedDates: string[] = [],
  peakDates: string[] = [],
  now: Date = new Date()
): Record<string, MonthDayStatus> {
  const result: Record<string, MonthDayStatus> = {};
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const dayDate = new Date(year, month, day);
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    // Past date check
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const isPast = dayDate < startOfToday;

    // Advance window check (max 30 days)
    const maxDate = new Date(startOfToday.getTime() + 30 * 24 * 60 * 60 * 1000);
    const isBeyondMax = dayDate > maxDate;

    if (isPast || isBeyondMax || blockedDates.includes(dateStr)) {
      result[dateStr] = {
        dateStr,
        status: 'closed',
        availableSlotCount: 0,
        totalSlotCount: 0,
      };
      continue;
    }

    // Calculate slots for this day
    const daySlots = calculateDaySlots(
      dayDate,
      plan,
      existingBookings,
      consoles,
      60,
      10,
      20,
      now
    );

    const total = daySlots.length;
    const available = daySlots.filter((s) => s.isAvailable).length;

    let status: DayStatus = 'available';
    if (available === 0) {
      status = 'fully_booked';
    } else if (available / total <= 0.3) {
      status = 'limited';
    } else {
      status = 'available';
    }

    result[dateStr] = {
      dateStr,
      status,
      availableSlotCount: available,
      totalSlotCount: total,
    };
  }

  return result;
}
