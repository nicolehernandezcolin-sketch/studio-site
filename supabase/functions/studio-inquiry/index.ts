// Emails website inquiries from the studio portfolio to INBOX (reply-to: the sender), laid out as The First Page, then emails the sender their Muse Card.
// Needs a Resend sending key for nicolehernandez.co, saved as one of the secret names in KEY. STUDIO_FROM must be on a domain verified in Resend.
// Deploy: supabase functions deploy studio-inquiry --no-verify-jwt
const INBOX = "inquiries@nicolehernandez.co";
const FROM = Deno.env.get("STUDIO_FROM") ?? "Website inquiries <studio@nicolehernandez.co>";
const CARD_FROM = "Nicole Hernandez <studio@nicolehernandez.co>";
const SITE = "https://studio.nicolehernandez.co";
const KEY = Deno.env.get("UPATED_RESEND_API_KEY") ?? Deno.env.get("UPDATED_RESEND_API_KEY") ?? Deno.env.get("RESEND_API_KEY"); // first name is spelled as saved
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const LIMITS: Record<string, number> = { business: 60, name: 80, email: 160, need: 60, message: 4000 };
// Each kind of project has its own stained glass window at the top of both emails: img/mail/<name>.gif on the Muse Card, page-<name>.gif on The First Page.
const WINDOWS: Record<string, string> = { "A new immersive website": "world", "A redesign of my current site": "redesign", "An online shop": "shop", "An event or ticketing site": "event", "A launch page": "launch", "Not sure yet": "muse" };

const send = (body: unknown, once?: string) => fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(once ? { "Idempotency-Key": once } : {}) },
  body: JSON.stringify(body),
});

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plain = (s: string) => s.replace(/[^\p{L}\p{M}\p{N} '&,-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 50);

const type = "font-family:'Courier New',Courier,monospace", serif = "font-family:Gloock,Georgia,'Times New Roman',serif", sans = "font-family:Figtree,Arial,sans-serif";
const p = (s: string) => `<p style="margin:0 0 14px">${s}</p>`;
const row = ([k, v]: string[]) => `<tr><td width="98" valign="bottom" style="${sans};font-size:15px;font-weight:bold;color:#a81f37;padding:13px 8px 5px 0;border-bottom:2px solid #7f9dc4">${k}</td><td valign="bottom" style="${type};font-size:18px;line-height:23px;color:#1b2a6b;padding:13px 0 5px;border-bottom:2px solid #7f9dc4;word-break:break-word">${esc(v)}</td></tr>`;
const windowFor = (need: string) => Object.hasOwn(WINDOWS, need) ? WINDOWS[need] : "muse";
const button = (href: string, label: string) => `<tr><td align="center" style="padding:6px 9% 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#ffc266" style="border-radius:8px"><a href="${href}" style="display:inline-block;padding:15px 30px;${sans};font-size:18px;font-weight:bold;color:#1d0f2b;text-decoration:none">${label}</a></td></tr></table></td></tr>`;

// Both emails: a card in the library under a stained glass arch. `rows` are plain text; `inside` is HTML on the card, `below` is table rows under it.
function layout(o: { title: string; peek: string; art: string; alt: string; rows: string[][]; label: string; no: string; stamp: string; stampAlt: string; inside?: string; below: string; foot: string }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${esc(o.title)}</title></head>
<body style="margin:0;padding:0;background:#2a1230"><div style="display:none;max-height:0;overflow:hidden">${esc(o.peek)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#2a1230"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="font-size:0;line-height:0"><img src="${SITE}/img/mail/${o.art}.gif" width="600" alt="${o.alt}" style="display:block;width:100%;height:auto;border:0;${serif};font-size:32px;line-height:44px;color:#ffd98a;text-align:center"></td></tr>
<tr><td align="center"><table role="presentation" width="84%" cellpadding="0" cellspacing="0" bgcolor="#fff6dc" style="width:84%;background:#fff6dc;border:solid #d79a3c;border-width:0 4px 4px;border-radius:0 0 20px 20px"><tr><td style="padding:2px 6% 24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${o.rows.map(row).join("")}</table>${o.inside ?? ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px"><tr><td valign="middle" style="${type};font-size:14px;line-height:19px;font-weight:bold;color:#1b2a6b;white-space:nowrap">${o.label}<br>${o.no}</td><td align="right"><img src="${SITE}/img/mail/${o.stamp}.png" width="142" height="68" alt="${o.stampAlt}" style="display:inline-block;border:0;${type};font-size:20px;font-weight:bold;color:#c22f45"></td></tr></table>
</td></tr></table></td></tr>
${o.below}
<tr><td align="center" style="padding:34px 9% 44px;${sans};font-size:14px;line-height:21px;color:#e9d6c4">${o.foot}</td></tr>
</table></td></tr></table></body></html>`;
}

// For Nicole: everything they wrote.
function inquiry(d: Record<string, string>, no: string, date: string) {
  const first = d.name.split(" ")[0];
  const html = layout({
    title: "A new first page", peek: d.message.slice(0, 140), art: `page-${windowFor(d.need)}`, alt: "The First Page", label: "Muse Card", no, stamp: "stamp-new", stampAlt: "New muse",
    rows: [["Name", d.name], ["Business", d.business], ["Email", d.email], ["Dreaming up", d.need], ["Date", date]],
    inside: `<h2 style="margin:30px 0 10px;${serif};font-size:27px;line-height:32px;font-weight:normal;color:#a81f37">What they wrote</h2><div style="${type};font-size:18px;line-height:28px;color:#1b2a6b;word-break:break-word;border-bottom:2px solid #7f9dc4;padding-bottom:14px">${esc(d.message).replace(/\r?\n/g, "<br>")}</div>`,
    below: `<tr><td style="height:34px;font-size:0;line-height:0">&nbsp;</td></tr>${button(`mailto:${encodeURIComponent(d.email)}?subject=${encodeURIComponent("Your first page")}`, `Write back to ${esc(first)}`)}`,
    foot: `Or just hit reply. It goes straight to ${esc(first)}.`,
  });
  const text = `Business: ${d.business}\nName: ${d.name}\nEmail: ${d.email}\nDreaming up: ${d.need}\n\n${d.message}\n\nMuse Card No. ${no}\nReply to this email to write back to ${d.name}.`;
  return { from: FROM, to: [INBOX], reply_to: d.email, subject: `A new first page: ${d.name} from ${d.business}`, html, text };
}

// For the sender. It goes to an address nobody has confirmed, so it never repeats the message, and names can't carry a link.
function card(d: Record<string, string>, no: string, date: string) {
  const name = plain(d.name) || "Friend", business = plain(d.business), first = name.split(" ")[0], need = Object.hasOwn(WINDOWS, d.need) ? d.need : "Not sure yet";
  const why = "You're getting this because this address was entered at studio.nicolehernandez.co. If that wasn't you, you can ignore it.";
  const lines = ["Your first page just landed in the library, and this window lit up for it.", "This Muse Card is yours to keep. I'll read every word myself and write back to you here.", "Thought of something else? Just reply to this email."];
  const rows = [["Name", name], ...(business ? [["Business", business]] : []), ["Dreaming up", need], ["Date", date]];
  const html = layout({
    title: "Your Muse Card", peek: "A window in the library just lit up for you.", art: windowFor(need), alt: "Muse Card, from the studio of Nicole Hernandez", rows, label: "No.", no, stamp: "stamp", stampAlt: "Received",
    below: `<tr><td align="center" style="padding:44px 9% 0;color:#fff3dc;${sans};font-size:18px;line-height:28px"><p style="margin:0 0 16px;${serif};font-size:31px;line-height:38px;color:#ffd98a">Hi ${esc(first)},</p>${lines.map(p).join("")}<p style="margin:22px 0 0;${serif};font-size:25px;line-height:32px;color:#ffd98a">Nicole</p></td></tr>
<tr><td style="padding-top:10px;font-size:0;line-height:0"><a href="${SITE}"><img src="${SITE}/img/mail/doors.jpg" width="600" alt="The library, with its four stained glass doors" style="display:block;width:100%;height:auto;border:0;${sans};font-size:16px;line-height:24px;color:#fff3dc;text-align:center"></a></td></tr>
${button(SITE, "Step back into the library")}`,
    foot: why,
  });
  const text = `MUSE CARD\nThe studio of Nicole Hernandez\n\n${rows.map((r) => r.join(": ")).join("\n")}\nNo. ${no}\n\nHi ${first},\n\n${lines.join("\n\n")}\n\nNicole\n${SITE}\n\n${why}`;
  return { from: CARD_FROM, to: [d.email], reply_to: INBOX, subject: `Your Muse Card, ${first}`, html, text };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ ok: false, error: "POST only" }, 405);
  let raw: Record<string, unknown>;
  try { raw = await req.json(); } catch { return reply({ ok: false, error: "Bad request" }, 400); }
  if (!raw || typeof raw !== "object") return reply({ ok: false, error: "Bad request" }, 400);
  if (raw.company_fax) return reply({ ok: true }); // a bot filled the hidden field

  const d: Record<string, string> = {};
  for (const [k, max] of Object.entries(LIMITS)) d[k] = String(raw[k] ?? "").trim().slice(0, max);
  for (const k of Object.keys(LIMITS)) if (k !== "message") d[k] = d[k].replace(/[\r\n]+/g, " ");
  if (!d.business || !d.name || !d.message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(d.email))
    return reply({ ok: false, error: "Missing or invalid fields" }, 422);

  const now = new Date(), zone = { timeZone: "America/Los_Angeles" };
  const date = now.toLocaleDateString("en-US", { ...zone, month: "short", day: "numeric", year: "numeric" });
  const no = now.toLocaleString("en-CA", { ...zone, year: "2-digit", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).replace(/\D/g, "").replace(/^(\d{6})/, "$1-");
  const res = await send(inquiry(d, no, date));
  if (!res.ok) { console.error("Resend", res.status, await res.text()); return reply({ ok: false, error: "Not sent" }, 502); }

  // One card per address per day: Resend refuses a second email with the same key for 24 hours. The inquiry counts as sent either way.
  try {
    const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d.email.toLowerCase())))].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
    const c = await send(card(d, no, date), `muse-window-${hash}`);
    if (!c.ok) console.error("Card", c.status, await c.text());
  } catch (e) { console.error("Card", String(e)); }
  return reply({ ok: true, card: no });
});
