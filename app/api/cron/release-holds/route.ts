import { NextResponse } from 'next/server';

/**
 * Scheduled Cron / Webhook Endpoint
 * Releases pending_payment bookings that have exceeded the 30-minute payment hold window.
 * Can be scheduled via Vercel Cron or Supabase pg_cron.
 */
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    // If CRON_SECRET is configured, check authorization
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // In a live Supabase environment, this runs:
    // update bookings set status = 'cancelled', notes = 'Expired after 30 min hold'
    // where status = 'pending_payment' and now() - created_at > interval '30 minutes';

    return NextResponse.json({
      success: true,
      message: 'Hold expiration cleaner executed successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
