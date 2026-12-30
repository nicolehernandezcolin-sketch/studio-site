-- The Teams meeting link a guest gets as soon as they book. Empty: the email says Nicole will write with how to meet.
alter table public.call_settings add column meeting_url text not null default '';
