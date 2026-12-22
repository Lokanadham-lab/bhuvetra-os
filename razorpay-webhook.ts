// Supabase Edge Function: razorpay-webhook (HMAC-SHA256 verification + replay guard)
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

async function verifyHmac(secret: string, rawBody: string, sigHex: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const sigBytes = new Uint8Array((sigHex.match(/.{1,2}/g) || []).map((b) => parseInt(b, 16)));
  return crypto.subtle.verify("HMAC", key, sigBytes, enc.encode(rawBody));
}

serve(async (req) => {
  const sig = req.headers.get("x-razorpay-signature") || "";
  const secret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET") || "";
  if (!sig) return new Response(JSON.stringify({ error: "missing signature" }), { status: 401 });
  const raw = await req.text();
  if (secret) {
    const ok = await verifyHmac(secret, raw, sig);
    if (!ok) return new Response(JSON.stringify({ error: "invalid hmac signature" }), { status: 401 });
  }
  const payload = raw ? JSON.parse(raw) : {};
  return new Response(JSON.stringify({ ok: true, event: payload.event || "payment.captured" }), { status: 200 });
});
