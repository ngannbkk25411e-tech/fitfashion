-- Keep public profiles synchronized with Supabase Auth users.
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(public.profiles.full_name, excluded.full_name),
        phone = coalesce(public.profiles.phone, excluded.phone),
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_user_profile();

-- Backfill profiles for accounts created before the trigger was installed.
insert into public.profiles (id, email, full_name, phone)
select
  u.id,
  u.email,
  nullif(u.raw_user_meta_data ->> 'full_name', ''),
  nullif(u.raw_user_meta_data ->> 'phone', '')
from auth.users u
where u.deleted_at is null
on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(public.profiles.full_name, excluded.full_name),
      phone = coalesce(public.profiles.phone, excluded.phone),
      updated_at = now();

-- Add clearly labeled demo addresses for the currently registered demo accounts.
with user_pool as (
  select
    id,
    row_number() over (order by created_at, id) as rn,
    count(*) over () as total
  from auth.users
  where deleted_at is null
),
seed_addresses(n, recipient_name, phone, address_line, ward, district, province, postal_code) as (
  values
    (1,  'DEMO Recipient 01', '0000000001', 'DEMO DATA - 01 Example Street', 'DEMO Ward 01', 'DEMO District 01', 'Ho Chi Minh City', '700001'),
    (2,  'DEMO Recipient 02', '0000000002', 'DEMO DATA - 02 Sample Avenue', 'DEMO Ward 02', 'DEMO District 02', 'Ho Chi Minh City', '700002'),
    (3,  'DEMO Recipient 03', '0000000003', 'DEMO DATA - 03 Sample Road', 'DEMO Ward 03', 'DEMO District 03', 'Ha Noi', '100003'),
    (4,  'DEMO Recipient 04', '0000000004', 'DEMO DATA - 04 Example Lane', 'DEMO Ward 04', 'DEMO District 04', 'Da Nang', '500004'),
    (5,  'DEMO Recipient 05', '0000000005', 'DEMO DATA - 05 Example Street', 'DEMO Ward 05', 'DEMO District 05', 'Can Tho', '900005'),
    (6,  'DEMO Recipient 06', '0000000006', 'DEMO DATA - 06 Sample Avenue', 'DEMO Ward 06', 'DEMO District 01', 'Ho Chi Minh City', '700006'),
    (7,  'DEMO Recipient 07', '0000000007', 'DEMO DATA - 07 Sample Road', 'DEMO Ward 07', 'DEMO District 02', 'Ho Chi Minh City', '700007'),
    (8,  'DEMO Recipient 08', '0000000008', 'DEMO DATA - 08 Example Lane', 'DEMO Ward 08', 'DEMO District 03', 'Ha Noi', '100008'),
    (9,  'DEMO Recipient 09', '0000000009', 'DEMO DATA - 09 Sample Street', 'DEMO Ward 09', 'DEMO District 04', 'Da Nang', '500009'),
    (10, 'DEMO Recipient 10', '0000000010', 'DEMO DATA - 10 Sample Avenue', 'DEMO Ward 10', 'DEMO District 05', 'Can Tho', '900010'),
    (11, 'DEMO Recipient 11', '0000000011', 'DEMO DATA - 11 Example Road', 'DEMO Ward 11', 'DEMO District 01', 'Ho Chi Minh City', '700011'),
    (12, 'DEMO Recipient 12', '0000000012', 'DEMO DATA - 12 Example Lane', 'DEMO Ward 12', 'DEMO District 02', 'Ho Chi Minh City', '700012')
)
insert into public.addresses (
  user_id, recipient_name, phone, address_line, ward, district, province, postal_code, is_default
)
select
  u.id,
  s.recipient_name,
  s.phone,
  s.address_line,
  s.ward,
  s.district,
  s.province,
  s.postal_code,
  s.n <= u.total
from seed_addresses s
join user_pool u on u.rn = ((s.n - 1) % u.total) + 1
where not exists (
  select 1
  from public.addresses a
  where a.user_id = u.id and a.phone = s.phone and a.recipient_name = s.recipient_name
);

-- Demo cart rows reference active products and in-stock variants to preserve foreign keys.
with user_pool as (
  select
    id,
    row_number() over (order by created_at, id) as rn,
    count(*) over () as total
  from auth.users
  where deleted_at is null
),
variant_pool as (
  select
    v.id,
    v.product_id,
    v.size,
    v.color,
    row_number() over (order by p.name, v.size, v.color, v.id) as rn,
    count(*) over () as total
  from public.product_variants v
  join public.products p on p.id = v.product_id
  where v.is_active = true and p.is_active = true and v.stock_quantity > 0
),
seed_rows as (
  select generate_series(1, 12) as n
)
insert into public.cart_items (user_id, product_id, variant_id, size, color, quantity)
select
  u.id,
  v.product_id,
  v.id,
  v.size,
  v.color,
  1 + (s.n % 3)
from seed_rows s
join user_pool u on u.rn = ((s.n - 1) % u.total) + 1
join variant_pool v on v.rn = ((s.n - 1) % v.total) + 1
where not exists (
  select 1
  from public.cart_items c
  where c.user_id = u.id and c.variant_id = v.id
);

-- Demo wishlist rows reference real products and avoid duplicate user/product pairs.
with user_pool as (
  select
    id,
    row_number() over (order by created_at, id) as rn,
    count(*) over () as total
  from auth.users
  where deleted_at is null
),
product_pool as (
  select
    id,
    row_number() over (order by name, id) as rn,
    count(*) over () as total
  from public.products
  where is_active = true
),
seed_rows as (
  select generate_series(1, 12) as n
)
insert into public.wishlist_items (user_id, product_id)
select
  u.id,
  p.id
from seed_rows s
join user_pool u on u.rn = ((s.n - 1) % u.total) + 1
join product_pool p on p.rn = ((s.n - 1) % p.total) + 1
where not exists (
  select 1
  from public.wishlist_items w
  where w.user_id = u.id and w.product_id = p.id
);
