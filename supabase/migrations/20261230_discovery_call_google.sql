-- Google Calendar: the address of the Apps Script web app (keep it private), and the Meet link made for each call. Replaces the shared link.
alter table public.call_settings add column calendar_url text not null default '', drop column meeting_url;
alter table public.calls add column meeting_url text not null default '';
