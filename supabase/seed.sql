-- Seed data for OO7 Gaming Kolhapur PS5 Rentals

-- Settings
insert into settings (key, value) values
('app_config', '{
  "brand_name": "OO7 Gaming Kolhapur",
  "tagline": "PS5 On Rent At Your Doorstep in Kolhapur | ₹200/Hour",
  "contact_phone": "+917249527509",
  "whatsapp_number": "917249527509",
  "upi_id": "oo7gaming@oksbi",
  "upi_payee_name": "OO7 Gaming Console Rentals",
  "deposit_mode": "with_booking",
  "default_deposit_inr": 1000,
  "city_delivery_fee_inr": 0,
  "outskirts_delivery_fee_inr": 0,
  "price_per_hour_inr": 200,
  "extra_controller_fee_inr": 100,
  "opening_hours_start": 10,
  "opening_hours_end": 20,
  "buffer_minutes": 60,
  "min_hours": 3,
  "max_advance_days": 30,
  "hold_minutes": 30,
  "max_games_per_booking": 3,
  "cancellation_free_hours": 6,
  "late_fee_per_hour_inr": 200
}'::jsonb)
on conflict (key) do nothing;

-- Consoles
insert into consoles (id, name, serial_no, status) values
('c1000000-0000-0000-0000-000000000001', 'PS5 Unit Alpha (OO7 Gaming)', 'OO7-PS5-001', 'active'),
('c2000000-0000-0000-0000-000000000002', 'PS5 Unit Bravo (OO7 Gaming)', 'OO7-PS5-002', 'active')
on conflict (id) do nothing;

-- Plans
insert into plans (id, tier, hours, price_inr, is_active) values
('b1000000-0000-0000-0000-000000000001', 'standard', 3, 600, true),
('b1000000-0000-0000-0000-000000000002', 'standard', 6, 1200, true),
('b1000000-0000-0000-0000-000000000003', 'standard', 12, 2400, true),
('b1000000-0000-0000-0000-000000000004', 'standard', 24, 4800, true)
on conflict (id) do nothing;

-- Addons
insert into addons (id, name, price_inr, max_qty, is_active) values
('a1000000-0000-0000-0000-000000000001', 'Extra DualSense Wireless Controller', 100, 3, true),
('a3000000-0000-0000-0000-000000000003', 'Ultra High-Speed HDMI 2.1 Cable', 0, 1, true)
on conflict (id) do nothing;

-- Games (Including PlayStation Plus Catalog)
insert into games (id, title, slug, tier, genres, players_min, players_max, age_rating, cover_url, is_available) values
('d1000000-0000-0000-0000-000000000001', 'Ghost of Tsushima: Director''s Cut', 'ghost-of-tsushima', 'premium', '{"Action","Open World","Adventure"}', 1, 1, 'Mature 18+', 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000002', 'Horizon Forbidden West', 'horizon-forbidden-west', 'premium', '{"Action","Open World","Sci-Fi"}', 1, 1, 'Teen 13+', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000003', 'Demon''s Souls', 'demons-souls', 'premium', '{"Action RPG","Dark Fantasy"}', 1, 1, 'Mature 18+', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000004', 'Returnal', 'returnal', 'premium', '{"Roguelike","Third-Person Shooter"}', 1, 2, 'Mature 18+', 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000005', 'Marvel''s Spider-Man: Miles Morales', 'spiderman-miles-morales', 'premium', '{"Action","Adventure","Superheroes"}', 1, 1, 'Teen 13+', 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000006', 'EA Sports FC 25', 'ea-sports-fc-25', 'standard', '{"Sports","Multiplayer"}', 1, 4, 'Everyone', 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000007', 'Tekken 8', 'tekken-8', 'standard', '{"Fighting","Action"}', 1, 2, 'Teen 13+', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80', true),
('d1000000-0000-0000-0000-000000000008', 'It Takes Two', 'it-takes-two', 'standard', '{"Co-op","Adventure"}', 2, 2, 'Everyone 10+', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80', true)
on conflict (id) do nothing;

-- Terms v1
insert into terms_versions (id, version, body_md) values
('f1000000-0000-0000-0000-000000000001', 1, 'Standard rental agreement for OO7 Gaming Kolhapur. Independent rental service, not affiliated with Sony.')
on conflict (id) do nothing;
