// Discovery call calendar for /book. GET lists the open times; POST books one, then emails Nicole and the guest with a calendar file.
// Hours, call length, notice and days off are in the table call_settings (one row). Bookings are in calls: set status to 'canceled' to free a time.
// Uses the same Resend key as studio-inquiry. Deploy: supabase functions deploy discovery-call --no-verify-jwt
import { createClient } from "jsr:@supabase/supabase-js@2";
const INBOX = "inquiries@nicolehernandez.co", FROM = "Nicole Hernandez <studio@nicolehernandez.co>", SITE = "https://studio.nicolehernandez.co";
const KEY = Deno.env.get("UPATED_RESEND_API_KEY") ?? Deno.env.get("UPDATED_RESEND_API_KEY") ?? Deno.env.get("RESEND_API_KEY"); // first name is spelled as saved
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
type Settings = { open: boolean; zone: string; minutes: number; notice_hours: number; days_ahead: number; hours: Record<string, [string, string][]>; days_off: string[] };

// The instant at which a clock in `zone` shows this date and time, daylight saving included.
function instant(day: string, minutes: number, zone: string) {
  const asked = Date.parse(`${day}T00:00:00Z`) + minutes * 6e4;
  const shown = (t: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(t).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  };
  let t = asked - (shown(asked) - asked);
  t += asked - shown(t);
  return t;
}
const mins = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

async function openTimes(s: Settings) {
  if (!s.open) return [];
  const now = Date.now(), first = now + s.notice_hours * 36e5, out: number[] = [];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: s.zone }).format(now);
  for (let i = 0; i <= s.days_ahead; i++) {
    const d = new Date(Date.parse(`${today}T12:00:00Z`) + i * 864e5), day = d.toISOString().slice(0, 10);
    if (s.days_off.includes(day)) continue;
    for (const [a, b] of s.hours[String(d.getUTCDay())] ?? []) for (let m = mins(a); m + s.minutes <= mins(b); m += s.minutes) { const t = instant(day, m, s.zone); if (t >= first) out.push(t); }
  }
  const { data, error } = await db.from("calls").select("starts_at, minutes").eq("status", "booked").gte("starts_at", new Date(now - 864e5).toISOString());
  if (error) throw error;
  return out.filter((t) => !data.some((c) => { const b = Date.parse(c.starts_at); return t < b + c.minutes * 6e4 && b < t + s.minutes * 6e4; }));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plain = (s: string) => s.replace(/[^\p{L}\p{M}\p{N} '&,-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 50);
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/([;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, "");
const ics = (id: string, t: number, m: number, title: string, about: string) => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nicole Hernandez//Studio//EN", "METHOD:PUBLISH", "BEGIN:VEVENT", `UID:${id}@studio.nicolehernandez.co`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(t)}`, `DTEND:${stamp(t + m * 6e4)}`, `SUMMARY:${icsText(title)}`, `DESCRIPTION:${icsText(about)}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const when = (t: number, zone: string) => new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(t);
const zoneOk = (z: string) => { try { new Intl.DateTimeFormat("en-US", { timeZone: z }); return true; } catch { return false; } };

const serif = "font-family:Gloock,Georgia,'Times New Roman',serif", sans = "font-family:Figtree,Arial,sans-serif";
const page = (title: string, big: string, lines: string[]) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head><body style="margin:0;background:#2a1230"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#2a1230"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td style="font-size:0"><img src="${SITE}/img/mail/doors.jpg" width="560" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:18px 18px 0 0"></td></tr><tr><td bgcolor="#fff6dc" style="border-radius:0 0 18px 18px;padding:32px 8% 36px;${sans};font-size:17px;line-height:26px;color:#1d0f2b"><h1 style="margin:0 0 14px;${serif};font-weight:normal;font-size:30px;line-height:36px;color:#a81f37">${esc(title)}</h1><p style="margin:0 0 18px;font-size:20px;line-height:28px;font-weight:bold">${esc(big)}</p>${lines.map((l) => `<p style="margin:0 0 14px">${l}</p>`).join("")}</td></tr></table></td></tr></table></body></html>`;
const send = (body: unknown) => fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { data: s, error } = await db.from("call_settings").select("*").single<Settings>();
    if (error) throw error;
    if (req.method === "GET") return reply({ ok: true, minutes: s.minutes, zone: s.zone, times: (await openTimes(s)).map((t) => new Date(t).toISOString()) });
    if (req.method !== "POST") return reply({ ok: false, error: "GET or POST only" }, 405);

    let raw: Record<string, unknown>;
    try { raw = await req.json(); } catch { return reply({ ok: false, error: "Bad request" }, 400); }
    if (!raw || typeof raw !== "object") return reply({ ok: false, error: "Bad request" }, 400);
    if (raw.company_fax) return reply({ ok: true }); // a bot filled the hidden field
    const get = (k: string, max: number) => String(raw[k] ?? "").trim().slice(0, max);
    const name = get("name", 80).replace(/[\r\n]+/g, " "), email = get("email", 160).toLowerCase(), note = get("note", 2000), t = Date.parse(get("time", 40)), z = get("zone", 60);
    if (!name || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) || !t) return reply({ ok: false, error: "Missing or invalid fields" }, 422);
    if (!(await openTimes(s)).includes(t)) return reply({ ok: false, error: "taken" }, 409);

    // One upcoming call per address, and a ceiling per hour, so nobody can fill the calendar.
    const same = await db.from("calls").select("id", { count: "exact", head: true }).eq("status", "booked").eq("email", email).gte("starts_at", new Date().toISOString());
    if (same.error) throw same.error;
    if (same.count) return reply({ ok: false, error: "already" }, 409);
    const lately = await db.from("calls").select("id", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 36e5).toISOString());
    if (lately.error) throw lately.error;
    if ((lately.count ?? 0) >= 8) return reply({ ok: false, error: "busy" }, 429);

    const row = await db.from("calls").insert({ starts_at: new Date(t).toISOString(), minutes: s.minutes, name, email, note }).select("id").single();
    if (row.error) { if (row.error.code === "23505") return reply({ ok: false, error: "taken" }, 409); throw row.error; }
    const id = row.data.id as string, theirs = zoneOk(z) && z ? z : s.zone, mine = when(t, s.zone);

    const toNicole = await send({
      from: "Discovery calls <studio@nicolehernandez.co>", to: [INBOX], reply_to: email, subject: `Discovery call booked: ${name}, ${mine}`,
      html: page("A discovery call is booked", mine, [`<b>${esc(name)}</b><br>${esc(email)}`, note ? `What they wrote:<br>${esc(note).replace(/\r?\n/g, "<br>")}` : "They didn't add a note.", `For them, that's ${esc(when(t, theirs))}.`, "Open the attached file to add it to your calendar, then reply to this email with how you'll meet (a phone number or a video link)."]),
      text: `Discovery call booked\n${mine}\n${name}, ${email}\nTheir time: ${when(t, theirs)}\n\n${note}\n\nReply to this email to send them a phone number or video link.`,
      attachments: [{ filename: "discovery-call.ics", content: b64(ics(id, t, s.minutes, `Discovery call with ${name}`, `${email}\n${note}`)), content_type: "text/calendar" }],
    });
    if (!toNicole.ok) { console.error("Resend", toNicole.status, await toNicole.text()); await db.from("calls").delete().eq("id", id); return reply({ ok: false, error: "Not sent" }, 502); }

    // The guest's address is unconfirmed, so their email never repeats the note, and names can't carry a link.
    try {
      const first = (plain(name) || "there").split(" ")[0], g = when(t, theirs);
      const lines = [`Hi ${esc(first)}, I'm looking forward to it. We'll have about ${s.minutes} minutes to talk about your ideas and what you'd love your website to do.`, "I'll write to you here before the call with how we'll meet.", "Need another time, or have a thought to share first? Just reply to this email.", "Nicole"];
      const r = await send({ from: FROM, to: [email], reply_to: INBOX, subject: "Your discovery call with Nicole", html: page("Your discovery call is booked", g, lines), text: `Your discovery call is booked\n${g}\n\n${lines.join("\n\n").replace(/&#(\d+);/g, (_, c) => String.fromCharCode(+c))}\n${SITE}`,
        attachments: [{ filename: "discovery-call.ics", content: b64(ics(id, t, s.minutes, "Discovery call with Nicole Hernandez", `Nicole will email you before the call with how to meet.\n${SITE}`)), content_type: "text/calendar" }] });
      if (!r.ok) console.error("Guest email", r.status, await r.text());
    } catch (e) { console.error("Guest email", String(e)); }
    return reply({ ok: true, time: new Date(t).toISOString(), minutes: s.minutes });
  } catch (e) { console.error(e); return reply({ ok: false, error: "Something went wrong" }, 500); }
});
