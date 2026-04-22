// Edge function: dispatch-command
// Authenticated UI call: validates user, role (operator/admin), PIN hash,
// inserts a `commands` row in `pending` state. The gateway long-polls the
// `commands` table via Realtime and writes back `acknowledged` → `executed`.
//
// Requires JWT (verify_jwt = true is default for this function).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DispatchBody {
  device_id: string;
  command: string;
  params?: Record<string, unknown>;
  pin: string;
}

async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const ALLOWED_COMMANDS = new Set([
  'START', 'STOP', 'START_ON_LOAD', 'RETURN_TO_MAINS',
  'FORCE_TRANSFER', 'FAULT_RESET', 'HORN_RESET', 'EMERGENCY_STOP',
  'SET_MODE_AUTO', 'SET_MODE_MANUAL', 'SET_MODE_STOP', 'SET_MODE_TEST',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'method_not_allowed' }), {
      status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'unauthenticated' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Verify caller using their JWT
  const userClient = createClient(SUPABASE_URL, ANON, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userResult, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userResult.user) {
    return new Response(JSON.stringify({ error: 'invalid_token' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  const userId = userResult.user.id;

  let body: DispatchBody;
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ error: 'invalid_json' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!body.device_id || !body.command || !body.pin) {
    return new Response(JSON.stringify({ error: 'missing_fields' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  if (!ALLOWED_COMMANDS.has(body.command)) {
    return new Response(JSON.stringify({ error: 'invalid_command' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Service-role client for privileged checks/inserts
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

  // Verify PIN
  const { data: pinRow } = await admin
    .from('user_pins').select('pin_hash').eq('user_id', userId).maybeSingle();
  if (!pinRow) {
    return new Response(JSON.stringify({ error: 'pin_not_set' }), {
      status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  const submittedHash = await sha256(body.pin);
  if (submittedHash !== pinRow.pin_hash) {
    return new Response(JSON.stringify({ error: 'invalid_pin' }), {
      status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Look up device + tenant + role
  const { data: device } = await admin
    .from('devices').select('id, tenant_id').eq('id', body.device_id).maybeSingle();
  if (!device) {
    return new Response(JSON.stringify({ error: 'unknown_device' }), {
      status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: roleRows } = await admin.from('user_roles')
    .select('role').eq('user_id', userId).eq('tenant_id', device.tenant_id);
  const roles = (roleRows ?? []).map(r => r.role);
  if (!roles.includes('admin') && !roles.includes('operator')) {
    return new Response(JSON.stringify({ error: 'forbidden' }), {
      status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Insert command (5s expiry by default)
  const { data: cmd, error: cmdErr } = await admin.from('commands').insert({
    tenant_id: device.tenant_id,
    device_id: device.id,
    issued_by: userId,
    command: body.command,
    params: body.params ?? {},
  }).select('id').single();

  if (cmdErr || !cmd) {
    return new Response(JSON.stringify({ error: cmdErr?.message ?? 'insert_failed' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  await admin.from('command_audit').insert({
    command_id: cmd.id,
    tenant_id: device.tenant_id,
    actor_id: userId,
    action: 'issued',
    detail: { command: body.command, params: body.params ?? {} },
  });

  return new Response(JSON.stringify({ ok: true, command_id: cmd.id, status: 'pending' }), {
    status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
