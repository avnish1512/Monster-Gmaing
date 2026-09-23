-- PS5 Rental Website Database Migration v2
-- Adds live session timer columns to bookings table

alter table bookings
  add column if not exists session_started_at timestamptz,
  add column if not exists session_ends_at timestamptz,
  add column if not exists extension_hours int default 0;

-- Comment for documentation
comment on column bookings.session_started_at is 'Timestamp when delivery partner handed over PS5 and activated timer';
comment on column bookings.session_ends_at is 'Timestamp when current gameplay session expires';
comment on column bookings.extension_hours is 'Cumulative extra hours extended by customer or admin';
