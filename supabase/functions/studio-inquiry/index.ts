// Emails website inquiries from the studio portfolio to INBOX, with reply-to set to the sender.
// Needs a Resend sending key for nicolehernandez.co, saved as one of the secret names in KEY. STUDIO_FROM must be on a domain verified in Resend.
// Deploy: supabase functions deploy studio-inquiry --no-verify-jwt
const INBOX = "inquiries@nicolehernandez.co";
const FROM = Deno.env.get("STUDIO_FROM") ?? "Website inquiries <studio@nicolehernandez.co>";
const KEY = Deno.env.get("UPATED_RESEND_API_KEY") ?? Deno.env.get("UPDATED_RESEND_API_KEY") ?? Deno.env.get("RESEND_API_KEY"); // first name is spelled as saved
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const LIMITS: Record<string, number> = { business: 60, name: 80, email: 160, need: 60, message: 4000 };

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

  const text = `Business: ${d.business}\nName: ${d.name}\nEmail: ${d.email}\nLooking for: ${d.need}\n\n${d.message}\n\nReply to this email to write back to ${d.name}.`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [INBOX], reply_to: d.email, subject: `Website inquiry from ${d.business}`, text }),
  });
  if (!res.ok) { console.error("Resend", res.status, await res.text()); return reply({ ok: false, error: "Not sent" }, 502); }
  return reply({ ok: true });
});
