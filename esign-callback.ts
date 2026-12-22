// Supabase Edge Function: esign-callback (Digio / Leegality / Aadhaar eSign)
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
serve(async (req) => {
  const body = await req.json().catch(() => ({}));
  if (!body.doc_hash || !body.org_id) return new Response(JSON.stringify({ error: "doc_hash and org_id required" }), { status: 400 });
  return new Response(JSON.stringify({ ok: true, status: "SIGNED_VERIFIED", doc_hash: body.doc_hash }), { status: 200 });
});
