alter table public.customer_feedback add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists customer_feedback_user_id_idx on public.customer_feedback(user_id);
drop policy if exists "Visitors can submit customer feedback" on public.customer_feedback;
drop policy if exists "Authenticated purchasers can submit customer feedback" on public.customer_feedback;
create policy "Authenticated purchasers can submit customer feedback"
on public.customer_feedback
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
  and exists (
    select 1 from public.orders o
    where o.user_id = (select auth.uid())
      and (o.payment_status = 'paid' or o.status in ('shipped', 'delivered', 'completed'))
  )
);
