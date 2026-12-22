// Supabase Edge Function: whatsapp-notify
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
serve(async (req) => {
  const { org_id, phone, template, payload } = await req.json().catch(() => ({}));
  if (!org_id || !phone || !template) return new Response(JSON.stringify({ error: "missing fields" }), { status: 400 });
  return new Response(JSON.stringify({ ok: true, queued: true, template, payload: payload || {} }), { status: 200 });
});
