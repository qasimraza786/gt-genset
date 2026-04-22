
-- =========================================================
-- 1. ROLES & TENANCY
-- =========================================================

CREATE TYPE public.app_role AS ENUM ('admin', 'operator', 'viewer');

CREATE TABLE public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.tenant_members (
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, user_id)
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, tenant_id, role)
);

CREATE TABLE public.user_pins (
  user_id UUID PRIMARY KEY,
  pin_hash TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Security-definer helpers (avoid recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _tenant_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND tenant_id = _tenant_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.is_tenant_member(_user_id UUID, _tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_members
    WHERE user_id = _user_id AND tenant_id = _tenant_id
  )
$$;

-- =========================================================
-- 2. DEVICE PROFILES & DEVICES
-- =========================================================

CREATE TABLE public.device_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor TEXT NOT NULL,
  model TEXT NOT NULL,
  register_map JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (vendor, model)
);

CREATE TABLE public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES public.device_profiles(id) ON DELETE SET NULL,
  serial TEXT NOT NULL,
  display_name TEXT NOT NULL,
  site_name TEXT,
  site_lat DOUBLE PRECISION,
  site_lng DOUBLE PRECISION,
  rated_kw NUMERIC,
  tank_capacity_l NUMERIC,
  last_comms_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, serial)
);

CREATE INDEX idx_devices_tenant ON public.devices(tenant_id);

-- =========================================================
-- 3. TELEMETRY (time-series, partition by month)
-- =========================================================

CREATE TABLE public.telemetry (
  id BIGSERIAL,
  device_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  ts TIMESTAMPTZ NOT NULL,
  payload JSONB NOT NULL,
  PRIMARY KEY (id, ts)
) PARTITION BY RANGE (ts);

-- Bootstrap partitions: previous, current, next month
DO $$
DECLARE
  cur DATE := date_trunc('month', now())::date;
  prev DATE := (date_trunc('month', now()) - INTERVAL '1 month')::date;
  nxt DATE := (date_trunc('month', now()) + INTERVAL '1 month')::date;
  nxt2 DATE := (date_trunc('month', now()) + INTERVAL '2 month')::date;
BEGIN
  EXECUTE format('CREATE TABLE public.telemetry_%s PARTITION OF public.telemetry FOR VALUES FROM (%L) TO (%L)',
    to_char(prev,'YYYY_MM'), prev, cur);
  EXECUTE format('CREATE TABLE public.telemetry_%s PARTITION OF public.telemetry FOR VALUES FROM (%L) TO (%L)',
    to_char(cur,'YYYY_MM'), cur, nxt);
  EXECUTE format('CREATE TABLE public.telemetry_%s PARTITION OF public.telemetry FOR VALUES FROM (%L) TO (%L)',
    to_char(nxt,'YYYY_MM'), nxt, nxt2);
END $$;

CREATE INDEX idx_telemetry_device_ts ON public.telemetry(device_id, ts DESC);
CREATE INDEX idx_telemetry_tenant_ts ON public.telemetry(tenant_id, ts DESC);

-- =========================================================
-- 4. COMMANDS, AUDIT, ALARMS, EVENTS
-- =========================================================

CREATE TYPE public.command_status AS ENUM ('pending','acknowledged','executed','failed','timeout');

CREATE TABLE public.commands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  issued_by UUID NOT NULL,
  command TEXT NOT NULL,
  params JSONB DEFAULT '{}'::jsonb,
  status public.command_status NOT NULL DEFAULT 'pending',
  ack_at TIMESTAMPTZ,
  executed_at TIMESTAMPTZ,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '5 seconds')
);
CREATE INDEX idx_commands_device_status ON public.commands(device_id, status);

CREATE TABLE public.command_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  command_id UUID NOT NULL REFERENCES public.commands(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL,
  actor_id UUID NOT NULL,
  action TEXT NOT NULL,
  detail JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_command ON public.command_audit(command_id);

CREATE TABLE public.alarms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  severity TEXT NOT NULL,
  message TEXT,
  raised_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  cleared_at TIMESTAMPTZ
);
CREATE INDEX idx_alarms_device_active ON public.alarms(device_id) WHERE cleared_at IS NULL;

CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  detail JSONB DEFAULT '{}'::jsonb,
  ts TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_events_device_ts ON public.events(device_id, ts DESC);

-- =========================================================
-- 5. ENABLE RLS
-- =========================================================

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_pins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.command_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alarms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- 6. RLS POLICIES
-- =========================================================

-- tenants: members can read; admins can update
CREATE POLICY "members read tenants" ON public.tenants FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), id));

-- tenant_members: members can see their own row
CREATE POLICY "see own membership" ON public.tenant_members FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_tenant_member(auth.uid(), tenant_id));

-- user_roles: users see their own roles; admins see tenant roles
CREATE POLICY "see own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), tenant_id, 'admin'));
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), tenant_id, 'admin'))
  WITH CHECK (public.has_role(auth.uid(), tenant_id, 'admin'));

-- user_pins: only owner can read/write own PIN hash
CREATE POLICY "own pin select" ON public.user_pins FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "own pin upsert" ON public.user_pins FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "own pin update" ON public.user_pins FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- device_profiles: any authenticated user can read; only admins can write (any tenant)
CREATE POLICY "read profiles" ON public.device_profiles FOR SELECT TO authenticated USING (true);

-- devices: tenant members read; admins write
CREATE POLICY "tenant members read devices" ON public.devices FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), tenant_id));
CREATE POLICY "admins manage devices" ON public.devices FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), tenant_id, 'admin'))
  WITH CHECK (public.has_role(auth.uid(), tenant_id, 'admin'));

-- telemetry: tenant members read
CREATE POLICY "tenant read telemetry" ON public.telemetry FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), tenant_id));

-- commands: tenant members read; operators+admins insert
CREATE POLICY "tenant read commands" ON public.commands FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), tenant_id));
CREATE POLICY "operators issue commands" ON public.commands FOR INSERT TO authenticated
  WITH CHECK (
    issued_by = auth.uid()
    AND (public.has_role(auth.uid(), tenant_id, 'operator')
         OR public.has_role(auth.uid(), tenant_id, 'admin'))
  );

-- command_audit: tenant members read
CREATE POLICY "tenant read audit" ON public.command_audit FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), tenant_id));

-- alarms / events: tenant members read
CREATE POLICY "tenant read alarms" ON public.alarms FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), tenant_id));
CREATE POLICY "tenant read events" ON public.events FOR SELECT TO authenticated
  USING (public.is_tenant_member(auth.uid(), tenant_id));

-- =========================================================
-- 7. TIMESTAMPS TRIGGERS
-- =========================================================

CREATE TRIGGER trg_devices_updated BEFORE UPDATE ON public.devices
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.device_profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_pins_updated BEFORE UPDATE ON public.user_pins
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =========================================================
-- 8. REALTIME
-- =========================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry;
ALTER PUBLICATION supabase_realtime ADD TABLE public.commands;
ALTER PUBLICATION supabase_realtime ADD TABLE public.alarms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.events;
