create table public.user_vouchers (
  user_id uuid not null references auth.users(id) on delete cascade,
  voucher_id text not null check (voucher_id in ('welcome10', 'save50k', 'freeship', 'extra30k', 'style15', 'big100k')),
  created_at timestamptz not null default now(),
  primary key (user_id, voucher_id)
);

alter table public.user_vouchers enable row level security;
revoke all on table public.user_vouchers from anon, public;
grant select, insert, delete on table public.user_vouchers to authenticated;

create policy "Users can read own vouchers"
  on public.user_vouchers for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can collect own vouchers"
  on public.user_vouchers for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can remove own vouchers"
  on public.user_vouchers for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Guest checkout is allowed, but vouchers are always tied to an authenticated owner.
-- The order RPC stays callable only by service_role, through the order-api Edge Function.
do $migration$
declare
  v_definition text;
  v_old_guard text := E'  IF p_user_id IS NULL THEN\n    RAISE EXCEPTION ''AUTHENTICATION_REQUIRED'';\n  END IF;';
  v_new_guard text := E'  IF p_user_id IS NULL AND v_voucher <> '''' THEN\n    RAISE EXCEPTION ''GUEST_VOUCHER_NOT_ALLOWED'';\n  END IF;\n\n  IF v_voucher <> '''' AND NOT EXISTS (\n    SELECT 1\n    FROM public.user_vouchers AS uv\n    WHERE uv.user_id = p_user_id\n      AND uv.voucher_id = lower(v_voucher)\n  ) THEN\n    RAISE EXCEPTION ''VOUCHER_NOT_COLLECTED'';\n  END IF;';
begin
  select pg_get_functiondef(p.oid)
    into v_definition
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname = 'place_fitfashion_order';

  if v_definition is null then
    raise exception 'place_fitfashion_order function was not found';
  end if;

  if position(v_old_guard in v_definition) = 0 then
    raise exception 'Expected authentication guard was not found; migration stopped without changing the function';
  end if;

  v_definition := replace(v_definition, v_old_guard, v_new_guard);
  execute v_definition;
end;
$migration$;
