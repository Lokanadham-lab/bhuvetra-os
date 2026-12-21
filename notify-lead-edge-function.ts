// supabase/functions/notify-lead/index.ts
// Deploy with: supabase functions deploy notify-lead
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  try {
    const payload = await req.json();
    console.log("BhuVetra Event:", payload);
    // Plug in WhatsApp Cloud API / Resend Email / Twilio SMS using Deno.env.get(...)
    return new Response(JSON.stringify({ ok: true, received: payload.event_type || "lead_created" }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 400 });
  }
});
