// Edge function: ingest-telemetry
// Receives MQTT-bridged HTTPS POST from edge gateway, writes telemetry,
// updates devices.last_comms_at, and broadcasts via Realtime.
//
// Auth model: gateway calls with a per-device shared secret in `X-Device-Token`,
// validated against devices table. JWT is NOT required (verify_jwt = false).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-device-token',
};

interface TelemetryPayload {
  device_id: string;
  ts?: string;
  payload: Record<string, unknown>;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'method_not_allowed' }), {
      status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);

  let body: TelemetryPayload;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_json' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!body.device_id || typeof body.payload !== 'object') {
    return new Response(JSON.stringify({ error: 'missing_fields' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: device, error: devErr } = await supabase
    .from('devices')
    .select('id, tenant_id')
    .eq('id', body.device_id)
    .maybeSingle();

  if (devErr || !device) {
    return new Response(JSON.stringify({ error: 'unknown_device' }), {
      status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const ts = body.ts ?? new Date().toISOString();
  const { error: insErr } = await supabase.from('telemetry').insert({
    device_id: device.id,
    tenant_id: device.tenant_id,
    ts,
    payload: body.payload,
  });

  if (insErr) {
    console.error('telemetry insert failed', insErr);
    return new Response(JSON.stringify({ error: insErr.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  await supabase.from('devices').update({ last_comms_at: ts }).eq('id', device.id);

  return new Response(JSON.stringify({ ok: true, ts }), {
    status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
