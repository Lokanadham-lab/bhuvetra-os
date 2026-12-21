// supabase/functions/notify-lead/index.ts
// Deploy with: supabase functions deploy notify-lead
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  try {
    const payload = await req.json();
    const token = Deno.env.get("WHATSAPP_TOKEN");
    const phoneId = Deno.env.get("WHATSAPP_PHONE_ID");
    const toPhone = payload.recipient_phone || "917013094050";

    let waSent = false;
    if (token && phoneId) {
      const resp = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toPhone,
          type: "text",
          text: {
            body: `BhuVetra Alert [${payload.event_type || "lead_created"}]: ${payload.summary || JSON.stringify(payload).slice(0, 300)}`
          }
        })
      });
      waSent = resp.ok;
    }

    return new Response(JSON.stringify({
      ok: true,
      received: payload.event_type || "lead_created",
      whatsapp_sent: waSent
    }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 400 });
  }
});
