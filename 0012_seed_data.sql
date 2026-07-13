-- ============================================================================
-- HAMRO Beverage — 0012: Seed data (LOCAL / DEVELOPMENT ONLY)
-- Creates demo auth users directly in auth.users. This pattern only works
-- against a local Supabase instance (supabase start) or a dev project where
-- you have direct DB access — never run against a shared production DB.
-- All demo passwords are "Password123!" — CHANGE IMMEDIATELY for anything
-- beyond local development.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Demo auth users + profiles + roles
-- ---------------------------------------------------------------------------
do $$
declare
  v_owner_id uuid := '10000000-0000-0000-0000-000000000001';
  v_manager_id uuid := '10000000-0000-0000-0000-000000000002';
  v_cashier_id uuid := '10000000-0000-0000-0000-000000000003';
  v_packer_id uuid := '10000000-0000-0000-0000-000000000004';
  v_rider1_id uuid := '10000000-0000-0000-0000-000000000005';
  v_rider2_id uuid := '10000000-0000-0000-0000-000000000006';
  v_viewer_id uuid := '10000000-0000-0000-0000-000000000007';
  v_customer1_id uuid := '10000000-0000-0000-0000-000000000008';
  v_customer2_id uuid := '10000000-0000-0000-0000-000000000009';
  v_pass text := crypt('Password123!', gen_salt('bf'));
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values
    ('00000000-0000-0000-0000-000000000000', v_owner_id, 'authenticated', 'authenticated', 'owner@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Prakash Shrestha"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_manager_id, 'authenticated', 'authenticated', 'manager@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sunita Gurung"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_cashier_id, 'authenticated', 'authenticated', 'cashier@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Bikash Thapa"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_packer_id, 'authenticated', 'authenticated', 'packer@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Anisha Rai"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_rider1_id, 'authenticated', 'authenticated', 'rider1@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Suresh Tamang"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_rider2_id, 'authenticated', 'authenticated', 'rider2@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ramesh Magar"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_viewer_id, 'authenticated', 'authenticated', 'viewer@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Auditor Account"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_customer1_id, 'authenticated', 'authenticated', 'customer1@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nabin Adhikari"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_customer2_id, 'authenticated', 'authenticated', 'customer2@hamrobeverage.test', v_pass, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sarita Karki"}', now(), now(), '', '', '', '');

  insert into profiles (id, full_name, email, phone) values
    (v_owner_id, 'Prakash Shrestha', 'owner@hamrobeverage.test', '9801000001'),
    (v_manager_id, 'Sunita Gurung', 'manager@hamrobeverage.test', '9801000002'),
    (v_cashier_id, 'Bikash Thapa', 'cashier@hamrobeverage.test', '9801000003'),
    (v_packer_id, 'Anisha Rai', 'packer@hamrobeverage.test', '9801000004'),
    (v_rider1_id, 'Suresh Tamang', 'rider1@hamrobeverage.test', '9801000005'),
    (v_rider2_id, 'Ramesh Magar', 'rider2@hamrobeverage.test', '9801000006'),
    (v_viewer_id, 'Auditor Account', 'viewer@hamrobeverage.test', '9801000007'),
    (v_customer1_id, 'Nabin Adhikari', 'customer1@hamrobeverage.test', '9841000008'),
    (v_customer2_id, 'Sarita Karki', 'customer2@hamrobeverage.test', '9841000009');

  insert into user_roles (user_id, role) values
    (v_owner_id, 'owner'), (v_manager_id, 'manager'), (v_cashier_id, 'cashier'),
    (v_packer_id, 'packer'), (v_rider1_id, 'rider'), (v_rider2_id, 'rider'),
    (v_viewer_id, 'viewer'), (v_customer1_id, 'customer'), (v_customer2_id, 'customer');

  insert into staff_members (id, employee_code, role) values
    (v_owner_id, 'EMP-001', 'owner'), (v_manager_id, 'EMP-002', 'manager'),
    (v_cashier_id, 'EMP-003', 'cashier'), (v_packer_id, 'EMP-004', 'packer'),
    (v_viewer_id, 'EMP-005', 'viewer');

  insert into riders (id, vehicle_type, license_number, phone) values
    (v_rider1_id, 'Motorbike', 'BA-1-PA-1111', '9801000005'),
    (v_rider2_id, 'Motorbike', 'BA-2-PA-2222', '9801000006');

  insert into customers (id, date_of_birth, age_verified_at, marketing_opt_in) values
    (v_customer1_id, '1994-03-12', now(), true),
    (v_customer2_id, '1990-07-22', now(), false);
end $$;

-- ---------------------------------------------------------------------------
-- 2. Inventory locations
-- ---------------------------------------------------------------------------
insert into inventory_locations (id, name, type, address) values
  ('20000000-0000-0000-0000-000000000001', 'Physical Store — Baneshwor', 'physical_store', 'New Baneshwor, Kathmandu'),
  ('20000000-0000-0000-0000-000000000002', 'Home Delivery Stock', 'home_delivery', 'Baneshwor Warehouse Annex'),
  ('20000000-0000-0000-0000-000000000003', 'Main Warehouse', 'warehouse', 'Balkumari, Lalitpur');

-- ---------------------------------------------------------------------------
-- 3. Delivery zones
-- ---------------------------------------------------------------------------
insert into delivery_zones (id, name, delivery_fee, cod_fee, minimum_order, free_delivery_threshold, estimated_delivery_minutes, late_night_allowed, prepaid_only_after, max_orders_per_day, boundary_note) values
  ('30000000-0000-0000-0000-000000000001', 'New Baneshwor / Mid-Baneshwor', 80, 20, 1000, 1500, 35, true, '23:00', 120, 'Within 3km of store'),
  ('30000000-0000-0000-0000-000000000002', 'Koteshwor / Tinkune', 100, 20, 1000, 1500, 45, true, '22:30', 100, '3-6km radius'),
  ('30000000-0000-0000-0000-000000000003', 'Kathmandu Durbar Marg / Thamel', 150, 20, 1500, 2500, 55, false, '21:00', 60, '6-9km radius'),
  ('30000000-0000-0000-0000-000000000004', 'Lalitpur / Jawalakhel / Patan', 130, 20, 1500, 2500, 50, false, '21:00', 60, 'Bagmati crossing zone');

-- ---------------------------------------------------------------------------
-- 4. Categories
-- ---------------------------------------------------------------------------
insert into categories (id, name, slug, description, sort_order) values
  ('40000000-0000-0000-0000-000000000001', 'Beer', 'beer', 'Local and imported beers, cold and ready to go.', 1),
  ('40000000-0000-0000-0000-000000000002', 'Wine', 'wine', 'Reds, whites, and rosés for every occasion.', 2),
  ('40000000-0000-0000-0000-000000000003', 'Whisky', 'whisky', 'Blended and premium whisky.', 3),
  ('40000000-0000-0000-0000-000000000004', 'Scotch & Single Malt', 'scotch-single-malt', 'Fine single malts and Scotch blends.', 4),
  ('40000000-0000-0000-0000-000000000005', 'Vodka', 'vodka', 'Smooth and crafted vodka.', 5),
  ('40000000-0000-0000-0000-000000000006', 'Rum', 'rum', 'Dark, spiced, and white rum.', 6),
  ('40000000-0000-0000-0000-000000000007', 'Gin', 'gin', 'Classic London dry and botanical gins.', 7),
  ('40000000-0000-0000-0000-000000000008', 'Brandy', 'brandy', 'Warm, rich brandies.', 8),
  ('40000000-0000-0000-0000-000000000009', 'Tequila', 'tequila', 'Blanco, reposado and añejo tequila.', 9),
  ('40000000-0000-0000-0000-000000000010', 'Liqueurs', 'liqueurs', 'Sweet, herbal, and creamy liqueurs.', 10),
  ('40000000-0000-0000-0000-000000000011', 'Ready-to-Drink', 'ready-to-drink', 'Pre-mixed cans and coolers.', 11),
  ('40000000-0000-0000-0000-000000000012', 'Mixers', 'mixers', 'Tonics, sodas, and cocktail mixers.', 12),
  ('40000000-0000-0000-0000-000000000013', 'Soft Drinks', 'soft-drinks', 'Non-alcoholic beverages.', 13),
  ('40000000-0000-0000-0000-000000000014', 'Snacks', 'snacks', 'The perfect pairing for your drink.', 14),
  ('40000000-0000-0000-0000-000000000015', 'Party Packs', 'party-packs', 'Bundled packs for gatherings.', 15),
  ('40000000-0000-0000-0000-000000000016', 'Offers', 'offers', 'Current deals and discounts.', 16),
  ('40000000-0000-0000-0000-000000000017', 'Limited Stock', 'limited-stock', 'Get these before they are gone.', 17),
  ('40000000-0000-0000-0000-000000000018', 'Premium Collection', 'premium-collection', 'Our finest bottles.', 18);

-- ---------------------------------------------------------------------------
-- 5. Brands
-- ---------------------------------------------------------------------------
insert into brands (id, name, slug, country_of_origin) values
  ('50000000-0000-0000-0000-000000000001', 'Gorkha', 'gorkha', 'Nepal'),
  ('50000000-0000-0000-0000-000000000002', 'Everest', 'everest', 'Nepal'),
  ('50000000-0000-0000-0000-000000000003', 'Tuborg', 'tuborg', 'Denmark'),
  ('50000000-0000-0000-0000-000000000004', 'Khukri', 'khukri', 'Nepal'),
  ('50000000-0000-0000-0000-000000000005', '8848', '8848', 'Nepal'),
  ('50000000-0000-0000-0000-000000000006', 'Ruslan', 'ruslan', 'Nepal'),
  ('50000000-0000-0000-0000-000000000007', 'Johnnie Walker', 'johnnie-walker', 'Scotland'),
  ('50000000-0000-0000-0000-000000000008', 'Glenfiddich', 'glenfiddich', 'Scotland'),
  ('50000000-0000-0000-0000-000000000009', 'Smirnoff', 'smirnoff', 'Russia'),
  ('50000000-0000-0000-0000-000000000010', 'Bacardi', 'bacardi', 'Cuba'),
  ('50000000-0000-0000-0000-000000000011', 'Old Durbar', 'old-durbar', 'Nepal'),
  ('50000000-0000-0000-0000-000000000012', 'Signature', 'signature', 'India'),
  ('50000000-0000-0000-0000-000000000013', 'Hunter', 'hunter', 'Nepal'),
  ('50000000-0000-0000-0000-000000000014', 'Coca-Cola', 'coca-cola', 'USA'),
  ('50000000-0000-0000-0000-000000000015', 'Schweppes', 'schweppes', 'UK'),
  ('50000000-0000-0000-0000-000000000016', 'Bombay Sapphire', 'bombay-sapphire', 'UK'),
  ('50000000-0000-0000-0000-000000000017', 'Jose Cuervo', 'jose-cuervo', 'Mexico'),
  ('50000000-0000-0000-0000-000000000018', 'Baileys', 'baileys', 'Ireland');

-- ---------------------------------------------------------------------------
-- 6. Products (30 across categories) + images + inventory levels
-- ---------------------------------------------------------------------------
do $$
declare
  loc_store uuid := '20000000-0000-0000-0000-000000000001';
  loc_delivery uuid := '20000000-0000-0000-0000-000000000002';
  loc_warehouse uuid := '20000000-0000-0000-0000-000000000003';
  p record;
begin
  -- temp table of product definitions
  create temporary table tmp_products (
    id uuid, name text, slug text, sku text, brand_id uuid, category_id uuid,
    bottle_size_ml int, abv numeric, mrp numeric, price numeric, premium boolean,
    limited boolean, country text, image text, store_qty int, delivery_qty int, warehouse_qty int, threshold int
  ) on commit drop;

  insert into tmp_products values
  (gen_random_uuid(),'Gorkha Extra Strong 650ml','gorkha-extra-strong-650ml','SKU-BEER-001','50000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',650,7.2,320,300,false,false,'Nepal','https://images.unsplash.com/photo-1600788886242-5c96aabe3757?w=800',48,24,120,10),
  (gen_random_uuid(),'Everest Premium Lager 650ml','everest-premium-lager-650ml','SKU-BEER-002','50000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000001',650,5.5,300,280,false,false,'Nepal','https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800',60,30,150,10),
  (gen_random_uuid(),'Tuborg Green 500ml (4-pack)','tuborg-green-500ml-4pack','SKU-BEER-003','50000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000001',500,4.6,720,680,false,false,'Denmark','https://images.unsplash.com/photo-1613743983303-b3e89f8968eb?w=800',30,15,80,8),
  (gen_random_uuid(),'Khukri Strong Beer 650ml','khukri-strong-beer-650ml','SKU-BEER-004','50000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000001',650,8,340,320,false,true,'Nepal','https://images.unsplash.com/photo-1587223962930-cb7f31384c19?w=800',18,6,40,10),
  (gen_random_uuid(),'8848 Craft Lager 500ml','8848-craft-lager-500ml','SKU-BEER-005','50000000-0000-0000-0000-000000000005','40000000-0000-0000-0000-000000000001',500,5,350,330,true,false,'Nepal','https://images.unsplash.com/photo-1571767454317-84a1b7d5a1c5?w=800',24,12,60,8),
  (gen_random_uuid(),'Ruslan Vodka 750ml','ruslan-vodka-750ml','SKU-VOD-001','50000000-0000-0000-0000-000000000006','40000000-0000-0000-0000-000000000005',750,42.8,1150,1050,false,false,'Nepal','https://images.unsplash.com/photo-1608885898957-a559228e8749?w=800',20,10,50,6),
  (gen_random_uuid(),'Smirnoff Red Vodka 750ml','smirnoff-red-vodka-750ml','SKU-VOD-002','50000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000005',750,37.5,2200,2050,false,false,'Russia','https://images.unsplash.com/photo-1608885898957-a559228e8749?w=800',15,8,35,5),
  (gen_random_uuid(),'Smirnoff Blue Label 750ml','smirnoff-blue-750ml','SKU-VOD-003','50000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000005',750,50,3200,3000,true,false,'Russia','https://images.unsplash.com/photo-1609951651473-9fdbf3395f0e?w=800',8,4,15,4),
  (gen_random_uuid(),'Old Durbar 12YO Whisky 750ml','old-durbar-12yo-750ml','SKU-WHI-001','50000000-0000-0000-0000-000000000011','40000000-0000-0000-0000-000000000003',750,42.8,2450,2300,true,false,'Nepal','https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800',22,10,45,6),
  (gen_random_uuid(),'Signature Premier Whisky 750ml','signature-premier-750ml','SKU-WHI-002','50000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000003',750,42.8,1800,1650,false,false,'India','https://images.unsplash.com/photo-1527281400683-1aefee6bca7e?w=800',26,14,55,8),
  (gen_random_uuid(),'Hunter Rum-Whisky 750ml','hunter-rw-750ml','SKU-WHI-003','50000000-0000-0000-0000-000000000013','40000000-0000-0000-0000-000000000003',750,42.8,1450,1350,false,false,'Nepal','https://images.unsplash.com/photo-1527281400683-1aefee6bca7e?w=800',30,16,60,8),
  (gen_random_uuid(),'Johnnie Walker Black Label 750ml','jw-black-label-750ml','SKU-SCO-001','50000000-0000-0000-0000-000000000007','40000000-0000-0000-0000-000000000004',750,40,7800,7500,true,false,'Scotland','https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800',12,6,20,4),
  (gen_random_uuid(),'Johnnie Walker Red Label 750ml','jw-red-label-750ml','SKU-SCO-002','50000000-0000-0000-0000-000000000007','40000000-0000-0000-0000-000000000004',750,40,4200,3950,false,false,'Scotland','https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800',16,8,25,5),
  (gen_random_uuid(),'Glenfiddich 12YO Single Malt 750ml','glenfiddich-12yo-750ml','SKU-SCO-003','50000000-0000-0000-0000-000000000008','40000000-0000-0000-0000-000000000004',750,40,9800,9500,true,true,'Scotland','https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800',6,2,10,3),
  (gen_random_uuid(),'Bacardi Superior White Rum 750ml','bacardi-superior-750ml','SKU-RUM-001','50000000-0000-0000-0000-000000000010','40000000-0000-0000-0000-000000000006',750,37.5,2600,2450,false,false,'Cuba','https://images.unsplash.com/photo-1609951651473-9fdbf3395f0e?w=800',18,9,30,5),
  (gen_random_uuid(),'Bacardi Black Rum 750ml','bacardi-black-750ml','SKU-RUM-002','50000000-0000-0000-0000-000000000010','40000000-0000-0000-0000-000000000006',750,37.5,2700,2550,false,false,'Cuba','https://images.unsplash.com/photo-1609951651473-9fdbf3395f0e?w=800',14,7,22,5),
  (gen_random_uuid(),'Bombay Sapphire Gin 750ml','bombay-sapphire-750ml','SKU-GIN-001','50000000-0000-0000-0000-000000000016','40000000-0000-0000-0000-000000000007',750,40,4800,4550,true,false,'UK','https://images.unsplash.com/photo-1608270586620-71f9b2c6b3d1?w=800',10,5,18,4),
  (gen_random_uuid(),'Jose Cuervo Especial Gold Tequila 750ml','cuervo-especial-750ml','SKU-TEQ-001','50000000-0000-0000-0000-000000000017','40000000-0000-0000-0000-000000000009',750,38,4200,3990,false,false,'Mexico','https://images.unsplash.com/photo-1615887101840-6d5da3439e79?w=800',9,4,14,3),
  (gen_random_uuid(),'Baileys Irish Cream 750ml','baileys-irish-cream-750ml','SKU-LIQ-001','50000000-0000-0000-0000-000000000018','40000000-0000-0000-0000-000000000010',750,17,4100,3900,true,false,'Ireland','https://images.unsplash.com/photo-1569937756447-1d4ef6a0e3f6?w=800',8,4,12,3),
  (gen_random_uuid(),'Old Durbar Reserve Brandy 750ml','old-durbar-brandy-750ml','SKU-BRA-001','50000000-0000-0000-0000-000000000011','40000000-0000-0000-0000-000000000008',750,42.8,1550,1450,false,false,'Nepal','https://images.unsplash.com/photo-1527281400683-1aefee6bca7e?w=800',20,10,35,6),
  (gen_random_uuid(),'Red Wine Reserve 750ml','red-wine-reserve-750ml','SKU-WIN-001','50000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000002',750,13,1900,1750,false,false,'India','https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=800',16,8,28,5),
  (gen_random_uuid(),'White Wine Classic 750ml','white-wine-classic-750ml','SKU-WIN-002','50000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000002',750,12.5,1850,1700,false,false,'India','https://images.unsplash.com/photo-1560148218-1a83060f7b32?w=800',14,7,24,5),
  (gen_random_uuid(),'Smirnoff Ice Ready-to-Drink 275ml','smirnoff-ice-275ml','SKU-RTD-001','50000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000011',275,4.5,380,350,false,false,'Russia','https://images.unsplash.com/photo-1560963689-b5682b6440f9?w=800',35,20,60,8),
  (gen_random_uuid(),'Tonic Water 300ml','schweppes-tonic-300ml','SKU-MIX-001','50000000-0000-0000-0000-000000000015','40000000-0000-0000-0000-000000000012',300,0,150,140,false,false,'UK','https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=800',60,40,150,15),
  (gen_random_uuid(),'Club Soda 300ml','schweppes-soda-300ml','SKU-MIX-002','50000000-0000-0000-0000-000000000015','40000000-0000-0000-0000-000000000012',300,0,130,120,false,false,'UK','https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=800',55,35,140,15),
  (gen_random_uuid(),'Coca-Cola 500ml','coca-cola-500ml','SKU-SOFT-001','50000000-0000-0000-0000-000000000014','40000000-0000-0000-0000-000000000013',500,0,90,85,false,false,'USA','https://images.unsplash.com/photo-1554866585-cd94860890b7?w=800',100,60,250,20),
  (gen_random_uuid(),'Salted Peanuts 150g','salted-peanuts-150g','SKU-SNK-001',null,'40000000-0000-0000-0000-000000000014',150,0,180,160,false,false,'Nepal','https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=800',70,45,140,15),
  (gen_random_uuid(),'Spicy Chiura Mix 200g','spicy-chiura-mix-200g','SKU-SNK-002',null,'40000000-0000-0000-0000-000000000014',200,0,150,140,false,false,'Nepal','https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=800',65,40,130,15),
  (gen_random_uuid(),'Weekend Party Pack (Beer x12)','weekend-party-pack-beer-12','SKU-PACK-001','50000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000015',650,7.2,3600,3200,false,true,'Nepal','https://images.unsplash.com/photo-1600788886242-5c96aabe3757?w=800',10,5,20,4),
  (gen_random_uuid(),'Match Night Whisky + Mixer Combo','match-night-whisky-mixer-combo','SKU-PACK-002','50000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000015',750,42.8,2050,1850,false,true,'Nepal','https://images.unsplash.com/photo-1527281400683-1aefee6bca7e?w=800',12,6,18,4);

  for p in select * from tmp_products loop
    insert into products (id, name, slug, sku, brand_id, category_id, description, tasting_notes, serving_suggestions, country_of_origin, bottle_size_ml, abv_percentage, mrp, selling_price, cost_price, is_premium, is_limited, status, low_stock_threshold)
    values (
      p.id, p.name, p.slug, p.sku, p.brand_id, p.category_id,
      p.name || ' — a great choice for any occasion, delivered cold and fresh from HAMRO Beverage.',
      'Balanced profile with a smooth, satisfying finish.',
      'Best served chilled. Please drink responsibly.',
      p.country, p.bottle_size_ml, p.abv, p.mrp, p.price, round(p.price * 0.72, 2),
      p.premium, p.limited, 'published', p.threshold
    );

    insert into product_images (product_id, url, alt_text, sort_order, is_primary)
    values (p.id, p.image, p.name, 0, true);

    insert into inventory_levels (product_id, location_id, quantity) values
      (p.id, loc_store, p.store_qty),
      (p.id, loc_delivery, p.delivery_qty),
      (p.id, loc_warehouse, p.warehouse_qty);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 7. Promotions & coupons
-- ---------------------------------------------------------------------------
insert into promotions (id, name, type, description, discount_percentage, min_spend, start_at, end_at, stackable, auto_apply, is_active) values
  ('60000000-0000-0000-0000-000000000001', 'Free Delivery Above NPR 1,500', 'free_delivery', 'Automatically waives delivery fee on qualifying orders.', null, 1500, now(), now() + interval '1 year', false, true, true),
  ('60000000-0000-0000-0000-000000000002', 'Weekend 10% Discount', 'percentage', '10% off storewide on weekends.', 10, 1000, now(), now() + interval '1 year', false, true, true),
  ('60000000-0000-0000-0000-000000000003', 'First Order NPR 100 Off', 'first_order', 'NPR 100 off a customer''s first order.', null, 1000, now(), now() + interval '1 year', true, false, true),
  ('60000000-0000-0000-0000-000000000004', 'Match Night Beer Bundle', 'bundle_price', 'Special bundle pricing on party packs during match nights.', null, null, now(), now() + interval '1 year', false, true, true),
  ('60000000-0000-0000-0000-000000000005', 'Free Mixer with Selected Whisky', 'free_product', 'Get a free mixer with qualifying whisky purchases.', null, null, now(), now() + interval '1 year', true, true, true);

update promotions set max_discount = 500 where id = '60000000-0000-0000-0000-000000000002';

insert into promotion_rules (promotion_id, rule_type, rule_value) values
  ('60000000-0000-0000-0000-000000000004', 'category', '40000000-0000-0000-0000-000000000015'),
  ('60000000-0000-0000-0000-000000000005', 'category', '40000000-0000-0000-0000-000000000003');

insert into coupons (id, promotion_id, code, description, usage_limit) values
  ('70000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000003', 'WELCOME100', 'NPR 100 off your first order', 1000),
  ('70000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000002', 'WEEKEND10', '10% off weekend orders', null);

-- ---------------------------------------------------------------------------
-- 8. Homepage sections & banners
-- ---------------------------------------------------------------------------
insert into homepage_sections (section_key, title, sort_order, config) values
  ('hero', 'Premium drinks, delivered tonight.', 0, '{"cta_label":"Shop Now","cta_link":"/shop"}'),
  ('best_sellers', 'Best Sellers', 1, '{}'),
  ('new_arrivals', 'New Arrivals', 2, '{}'),
  ('limited_stock', 'Limited Stock', 3, '{}'),
  ('offers_of_week', 'Offers of the Week', 4, '{}'),
  ('under_1500', 'Under NPR 1,500', 5, '{"max_price": 1500}'),
  ('premium_picks', 'Premium Picks', 6, '{}'),
  ('party_packs', 'Match Night / Party Packs', 7, '{}'),
  ('recommended', 'Recommended For You', 8, '{}');

insert into banners (title, image_url, link_url, sort_order) values
  ('Match Night Specials', 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=1600', '/offers', 0),
  ('Premium Single Malts', 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=1600', '/category/scotch-single-malt', 1);

-- ---------------------------------------------------------------------------
-- 9. Store settings (defaults, all editable from Admin > Settings)
-- ---------------------------------------------------------------------------
insert into store_settings (key, value, description) values
  ('store_name', '"HAMRO Beverage"', 'Public store name'),
  ('store_is_open', 'true', 'Master open/closed toggle for the whole store'),
  ('maintenance_mode', 'false', 'Show maintenance page to customers when true'),
  ('holiday_closure_mode', 'false', 'Show holiday closure banner when true'),
  ('minimum_order_amount', '1000', 'Default minimum order amount, NPR'),
  ('cod_service_charge', '20', 'Default COD service charge, NPR'),
  ('free_delivery_threshold', '1500', 'Default free delivery threshold, NPR'),
  ('delivery_hours', '{"open":"10:00","close":"23:00"}', 'Default delivery availability window'),
  ('late_night_delivery_enabled', 'true', 'Whether any zone may deliver late night'),
  ('prepaid_only_after', '"22:00"', 'Time after which COD is disabled unless a zone overrides it'),
  ('max_delivery_radius_km', '9', 'Soft cap for enabled delivery zones'),
  ('contact_phone', '""', 'Public contact number (blank until set by Admin)'),
  ('whatsapp_number', '""', 'Public WhatsApp number (blank until set by Admin)'),
  ('support_email', '""', 'Public support email (blank until set by Admin)'),
  ('emergency_number', '""', 'Emergency contact number (blank until set by Admin)'),
  ('age_requirement', '18', 'Minimum purchase age'),
  ('age_gate_wording', '"You must be 18 or older to enter this site."', 'Age gate modal copy'),
  ('id_verification_note_enabled', 'true', 'Show "ID may be required at delivery" note at checkout'),
  ('responsible_drinking_message', '"HAMRO Beverage promotes responsible drinking. Please enjoy alcohol in moderation and never drink and drive."', 'Footer / policy copy'),
  ('announcement_bar', '{"enabled": false, "text": ""}', 'Optional top-of-page announcement'),
  ('currency', '"NPR"', 'Store currency code'),
  ('order_notification_sound_enabled', 'true', 'Play a sound in Admin when a new order arrives'),
  ('notification_recipients', '["manager@hamrobeverage.test","owner@hamrobeverage.test"]', 'Emails/roles notified of new orders'),
  ('invoice_footer_text', '"Thank you for shopping with HAMRO Beverage. Please drink responsibly."', 'Printed on invoices and receipts'),
  ('secret_payment_config', '{"esewa": {"merchant_id": "", "secret_key": ""}, "khalti": {"public_key": "", "secret_key": ""}, "fonepay": {"merchant_code": "", "secret_key": ""}, "bank_transfer": {"account_name": "", "account_number": "", "bank_name": ""}}', 'Server-only payment credentials — never exposed to the public read policy');

-- ---------------------------------------------------------------------------
-- 10. A few demo orders across statuses (for Admin/Orders + tracking demos)
-- ---------------------------------------------------------------------------
do $$
declare
  v_customer1_id uuid := '10000000-0000-0000-0000-000000000008';
  v_zone uuid := '30000000-0000-0000-0000-000000000001';
  v_order1 uuid := gen_random_uuid();
  v_order2 uuid := gen_random_uuid();
  v_order3 uuid := gen_random_uuid();
  v_product uuid;
  v_rider1 uuid := '10000000-0000-0000-0000-000000000005';
begin
  select id into v_product from products where slug = 'gorkha-extra-strong-650ml';

  insert into orders (id, customer_id, recipient_name, recipient_phone, delivery_zone_id, address_snapshot, age_confirmed, recipient_age_confirmed, subtotal, delivery_fee, cod_fee, total_amount, payment_method, payment_status, status, source)
  values
    (v_order1, v_customer1_id, 'Nabin Adhikari', '9841000008', v_zone, '{"full_address":"Baneshwor Height, Kathmandu","landmark":"Near City Center"}', true, true, 1500, 0, 20, 1520, 'cod', 'unpaid', 'delivered', 'online'),
    (v_order2, v_customer1_id, 'Nabin Adhikari', '9841000008', v_zone, '{"full_address":"Baneshwor Height, Kathmandu","landmark":"Near City Center"}', true, true, 900, 80, 20, 1000, 'cod', 'unpaid', 'out_for_delivery', 'online'),
    (v_order3, null, 'Walk-in Customer', '9800000000', null, '{}', true, true, 640, 0, 0, 640, 'mock', 'verified', 'new_order', 'pos');

  insert into order_items (order_id, product_id, product_name_snapshot, unit_price, quantity, line_total) values
    (v_order1, v_product, 'Gorkha Extra Strong 650ml', 300, 5, 1500),
    (v_order2, v_product, 'Gorkha Extra Strong 650ml', 300, 3, 900),
    (v_order3, v_product, 'Gorkha Extra Strong 650ml', 320, 2, 640);

  insert into rider_assignments (order_id, rider_id, status, cash_collected, delivered_at) values
    (v_order1, v_rider1, 'delivered', 1520, now() - interval '2 hours');
  insert into rider_assignments (order_id, rider_id, status) values
    (v_order2, v_rider1, 'assigned');
end $$;
