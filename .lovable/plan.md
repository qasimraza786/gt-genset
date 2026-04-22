

# Senior Developer Review — Modbus Feasibility Audit

Acting as a senior controls/IoT engineer who has shipped fleet telemetry over Modbus RTU/TCP for DSE, ComAP and DATAKOM controllers. Below is an honest audit of **what the current UI promises vs. what Modbus can actually deliver**, plus the changes required to make this a credible MVP.

---

## 1. Features That ARE Fully Possible Over Modbus

These work today on DSE 7320, ComAP InteliLite, DATAKOM D-500 — keep as-is:

| Feature | Register source | Notes |
|---|---|---|
| Engine telemetry (RPM, oil pressure, coolant temp, battery V, hours) | Holding registers | 1–5s poll |
| Electrical (V L1/L2/L3, I L1/L2/L3, kW, kVA, PF, Hz) | Holding registers | 1s poll |
| Fuel level (%) | Single register | If fuel sender wired to controller |
| Mode read/write (Stop/Manual/Auto/Test) | Single coil/register write | Already mapped |
| Start / Stop / Start-on-load / Fault reset / Horn reset | Command register write | Already mapped |
| Active alarm codes | Alarm register block | Decode against vendor table |
| Engine hours, start counter, kWh export | Counters | Read-only |
| Breaker status (MCB/GCB aux) | Status bit registers | Read-only over Modbus |

---

## 2. Features That Are NOT Possible Over Pure Modbus — Need Re-design

These are currently shown in the UI as if they "just work." They do not.

### 2.1 GPS location & live map tracking
**Modbus controllers do not have GPS.** The map on the dashboard implies real-time vehicle/site tracking. Modbus alone gives you a static site coordinate from the database, not live GPS.
- **Fix:** Either (a) label coordinates as "Site Location (configured)" not "Live GPS", or (b) require an external GPS modem (Teltonika FMB, Queclink) alongside the Modbus gateway and ingest GPS via a separate MQTT topic.

### 2.2 Fuel theft detection / litre-accurate burn rate
Controller fuel sender is a **resistive float gauge with ±5–10% accuracy** and 1% resolution. You cannot reliably detect theft of <50 L from a 1000 L tank using this signal.
- **Fix:** Either (a) downgrade "Fuel Theft Panel" to "Fuel Anomaly Detection" with a clear ±10% tolerance band, or (b) require a capacitive fuel probe (Technoton DUT-E, Escort TD) wired to a separate ADC — not the controller.

### 2.3 SFC (Specific Fuel Consumption) in g/kWh
Controllers don't measure mass fuel flow. SFC requires a **fuel flow meter** (DFM, VZO) on the supply+return lines.
- **Fix:** Compute *estimated* L/h from Δ fuel-level / Δ time × tank capacity, label as "Estimated burn rate", remove g/kWh claim or mark "requires flow meter".

### 2.4 Remote firmware update of the controller
Not in scope of standard Modbus. DSE/ComAP have proprietary tools (DSE Configuration Suite, InteliConfig) over USB/serial.
- **Fix:** Remove from roadmap or scope as "controller config push via vendor SDK on edge gateway only."

### 2.5 Real-time video / camera feeds
Implied nowhere yet but worth flagging — Modbus is text register polling at 9600–115200 baud, no media.

### 2.6 Sub-second event timestamps
Modbus polling is typically 1–5 s. The "transfer event log" with millisecond `durationMs` cannot be sourced purely from polling — you'll miss MCB→GCB transitions <1s.
- **Fix:** Edge gateway must capture events locally (interrupt-driven on aux contacts) and stream to cloud; cloud cannot interpolate.

### 2.7 Predictive maintenance / vibration / oil quality
Controllers expose hours and a few thresholds, not vibration spectra or oil particle counts.
- **Fix:** Frame Maintenance module as **hours-based + alarm-based scheduling only** for MVP. Predictive features need add-on sensors (IIoT vibration pucks).

### 2.8 Multi-genset synchronisation / load sharing control from cloud
Sync is done by the controller itself (DSE 8610, ComAP InteliGen) over CAN at <10 ms. **You cannot close the sync loop from the cloud** — latency is 100–2000 ms.
- **Fix:** Cloud only *monitors* sync state and *initiates* parallel mode; the controller executes. Make this explicit in the Bulk Control page.

### 2.9 Reading arbitrary OEM-specific data
Each controller vendor has different register maps, scaling, endianness, and some values are in proprietary CAN-bus pass-through registers (J1939). The current `controllerProfiles.ts` is a good start but **register addresses shown are placeholders** and will not work on real hardware without per-model verification against the vendor's GenComm / Modbus manual.
- **Fix:** Ship a "Controller Profile Validator" tool: connect to a real unit, read 10 known-value registers, confirm scaling, save profile to DB.

---

## 3. Architecture Gaps Between UI and Reality

The UI assumes a direct browser↔controller link. Real deployments need:

```text
Controller (RS-485 Modbus RTU)
   │
Edge Gateway (Teltonika RUT, Moxa, custom Linux)
   │  - polls Modbus 1–5s
   │  - buffers offline
   │  - pushes via MQTT/HTTPS
   ▼
Ingest service (Supabase Edge Function + queue)
   ▼
Postgres (time-series table) + Realtime channel
   ▼
React UI
```

**Currently missing:**
1. No edge gateway protocol defined (MQTT topic schema, auth, retry, offline buffer).
2. No time-series storage strategy (TimescaleDB / partitioned table / downsampling).
3. No command ack/timeout pipeline — UI shows "Started" but controller may have rejected the write.
4. No comms-loss handling — UI will show stale data as if live.
5. No write-throttling / command queue per device — risk of register collisions.

---

## 4. Concrete Changes Required for an Honest MVP

Grouped by priority. No code yet — this is the plan.

### P0 — Truthfulness fixes (UI-only, no hardware needed)
1. **Map page:** rename "Live Tracking" → "Site Locations". Remove vehicle-style movement animation.
2. **Fuel Theft Panel:** rename → "Fuel Anomaly Detection (±10%)". Add disclaimer tooltip.
3. **SFC KPI:** relabel "Estimated L/h" not "g/kWh", or hide behind a "flow meter installed" feature flag.
4. **Genset status sync (already built):** add a `lastCommsAt` timestamp + greyed-out state when >30 s stale.
5. **Remote control panel:** add explicit "Command pending → Acknowledged → Executed" state machine instead of instant optimistic update.
6. **Controller Profiles:** add a banner "Register map unverified — calibrate before production use."

### P1 — Backend foundation (Lovable Cloud / Supabase)
7. Tables: `devices`, `device_profiles`, `telemetry` (hypertable-style partitioned), `commands`, `command_audit`, `alarms`, `events`.
8. Edge function `ingest-telemetry` — accepts MQTT-bridged HTTPS POST from gateway, writes telemetry + broadcasts via Realtime.
9. Edge function `dispatch-command` — writes to `commands` queue, gateway long-polls, writes ack back; UI subscribes via Realtime.
10. RLS: tenant isolation on every table; `user_roles` table with `app_role` enum (admin / operator / viewer); `has_role()` security-definer function.
11. Auth: email+password + Google OAuth; PIN-gate for remote commands stored as hashed per-user secret, not the current hardcoded `123456`.

### P2 — Edge gateway contract
12. Publish a documented MQTT topic schema (`tenants/{t}/devices/{d}/telemetry`, `…/commands`, `…/ack`).
13. Define Modbus poll groups per profile (fast 1 s, slow 30 s) to stay within RS-485 bandwidth.
14. Define command timeout (5 s) + retry policy.

### P3 — Realism upgrades
15. Add comms-loss banner per device.
16. Add a "Profile Calibration" wizard for new controller installs.
17. Replace simulated `useSimulatedGensets` with Realtime subscription once ingest is live (keep simulator behind a `?demo=1` flag for sales).

### P4 — Defer (out of MVP scope, document as such)
- True fuel theft detection (needs capacitive probe).
- GPS tracking (needs GPS modem).
- Predictive maintenance (needs vibration sensors).
- Cloud-driven sync/load-share (controller-local only).
- Controller firmware OTA.

---

## 5. Suggested Next Action

Pick one of:

**A. Apply the P0 truthfulness fixes now** — pure UI relabels and disclaimers, ~1 hour of edits, makes the demo honest without hardware.

**B. Build the P1 backend foundation** — tables, RLS, auth, edge functions, Realtime wiring. Largest single step toward a real MVP.

**C. Write the Edge Gateway Contract document** — MQTT topics, payload schemas, command lifecycle — so a firmware/gateway developer can start in parallel.

Tell me A, B, or C (or a mix) and I'll switch to default mode and execute.

