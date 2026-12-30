-- Discovery call bookings. Only the discovery-call function (service role) reads or writes these: row level security is on, with no policies.
create table public.call_settings (
  id boolean primary key default true check (id),
  open boolean not null default false,             -- false: the page offers no times
  zone text not null default 'America/Los_Angeles',
  minutes int not null default 30 check (minutes between 10 and 180),
  notice_hours int not null default 12,             -- nothing sooner than this
  days_ahead int not null default 21,
  hours jsonb not null default '{}'::jsonb,         -- weekday (0 = Sunday) to windows, such as {"1":[["09:00","12:00"]]}
  days_off date[] not null default '{}'
);
create table public.calls (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  minutes int not null,
  name text not null,
  email text not null,
  note text not null default '',
  status text not null default 'booked' check (status in ('booked', 'canceled')),
  created_at timestamptz not null default now()
);
create unique index calls_one_per_time on public.calls (starts_at) where status = 'booked';
alter table public.call_settings enable row level security;
alter table public.calls enable row level security;
revoke all on public.call_settings, public.calls from anon, authenticated;
grant all on public.call_settings, public.calls to service_role;
insert into public.call_settings (hours) values ('{"1":[["09:00","12:00"]],"2":[["09:00","12:00"]],"3":[["09:00","12:00"]],"4":[["09:00","12:00"]],"5":[["09:00","12:00"]]}');
