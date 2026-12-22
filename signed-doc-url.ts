// Supabase Edge Function: signed-doc-url
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
serve(async (req) => {
  const { org_id, doc_path, ttl_seconds = 3600 } = await req.json().catch(() => ({}));
  if (!org_id || !doc_path) return new Response(JSON.stringify({ error: "org_id and doc_path required" }), { status: 400 });
  return new Response(JSON.stringify({ ok: true, org_id, doc_path, expires_in: ttl_seconds }), { status: 200 });
});
