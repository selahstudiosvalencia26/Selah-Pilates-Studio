-- The Systems page, more exactly. Safe to run twice. Only the server (the secret key) may ask.

-- What is using the database space: payment screenshots, saved settings, bookings. Replaces the older function of the same name.
create or replace function dashboard_usage()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'database', pg_database_size(current_database()),
    'files', coalesce((select sum((metadata->>'size')::bigint) from storage.objects), 0),
    'receipts', coalesce((select sum(pg_column_size(data)) from dashboard_documents where name like 'proof-%'), 0),
    'receiptCount', (select count(*) from dashboard_documents where name like 'proof-%'),
    'documents', coalesce(pg_total_relation_size(to_regclass('public.dashboard_documents')), 0),
    'bookings', coalesce(pg_total_relation_size(to_regclass('public.booking_records')), 0)
  );
$$;

revoke all on function dashboard_usage() from public, anon, authenticated;
grant execute on function dashboard_usage() to service_role;

-- Counts one email sent today. Done inside the database in one step, so two emails sent at the same moment are both counted.
create or replace function dashboard_count_email(day text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into dashboard_documents (name, data)
  values ('email-count', jsonb_build_object('days', jsonb_build_object(day, 1)))
  on conflict (name) do update
  set data = jsonb_set(
        dashboard_documents.data,
        '{days}',
        coalesce(dashboard_documents.data->'days', '{}'::jsonb) || jsonb_build_object(day, coalesce((dashboard_documents.data->'days'->>day)::int, 0) + 1)
      ),
      updated_at = now();
$$;

revoke all on function dashboard_count_email(text) from public, anon, authenticated;
grant execute on function dashboard_count_email(text) to service_role;
