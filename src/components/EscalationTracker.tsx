import { Radio, Satellite, Plane, AlertTriangle, ShieldCheck } from 'lucide-react';
import { calculateHaversineDistanceMeters } from '../engine/ecosyncEngine';
import type { SimulationState } from '../types/ecosync';

interface EscalationTrackerProps {
  state: SimulationState;
  onOpenThermalModal: () => void;
  onConfirmHazard: () => void;
  onDismissFalseAlarm: () => void;
}

export function EscalationTracker({
  state,
  onOpenThermalModal,
  onConfirmHazard,
  onDismissFalseAlarm,
}: EscalationTrackerProps) {
  const targetSensor = state.sensors.find((s) => s.id === state.targetSensorId)!;
  const isFire = state.hazardType === 'bushfire';
  const isFlood = state.hazardType === 'flood';
  const isCyclone = state.hazardType === 'cyclone';
  const bvlosDistanceKm = (
    calculateHaversineDistanceMeters(state.drone.homePosition, targetSensor.position) / 1000
  ).toFixed(1);

  const tiers = [
    {
      tier: 1 as const,
      name: 'Tier 1: Terrestrial 4G/5G',
      icon: Radio,
      apis: 'Network Availability · Loss of Connectivity',
      statusText: state.tier === 1 ? 'NOMINAL' : isCyclone ? 'POWER & TOWER OUT' : 'TOWER OUTAGE',
      description:
        state.tier === 1
          ? `LTE-M / 5G cellular carrying ${state.regionCode} telemetry.`
          : isCyclone
            ? `${state.tower.id} & ${state.secondaryTower?.id} stopped (0V blackout). Remaining cellular degraded.`
            : `${state.tower.id} offline. Radio link drop detected.`,
    },
    {
      tier: 2 as const,
      name: 'Tier 2: Satellite / NTN',
      icon: Satellite,
      apis: 'Location Verification · Satellite NTN',
      statusText:
        state.tier < 2
          ? 'STANDBY'
          : state.canopyBlockageActive
            ? 'OCCLUDED (-14 dB)'
            : 'ORBITAL ACTIVE',
      description:
        state.tier < 2
          ? 'Direct-to-Cell orbital failover armed.'
          : state.canopyBlockageActive
            ? isFire
              ? 'Smoke & canopy blocked satellite uplink.'
              : isFlood
                ? 'Storm & culvert occluded satellite uplink.'
                : 'Cyclone eyewall rainband occluded ground satellite uplink.'
            : isCyclone
              ? `${targetSensor.id} checking grid power (0V) & tower damage via LEO-NTN.`
              : `${targetSensor.id} geofence verified (50m) via LEO-NTN.`,
    },
    {
      tier: 3 as const,
      name: 'Tier 3: Autonomous Drone',
      icon: Plane,
      apis: 'Location Retrieval · Edge Discovery · Edge App Mgmt · QoD',
      statusText:
        state.tier < 3
          ? 'STANDBY'
          : state.drone.phase === 'ON_STATION'
            ? 'ON STATION'
            : state.drone.phase === 'RETURNING'
              ? `RETURNING (${Math.round(state.drone.progress * 100)}%)`
              : state.drone.phase === 'STANDBY'
                ? 'DOCKED AT BOX'
                : `EN ROUTE (${Math.round(state.drone.progress * 100)}%)`,
      description:
        state.tier < 3
          ? `${state.drone.id} (${bvlosDistanceKm} km BVLOS) + ${state.edgeNode.id} armed.`
          : state.drone.phase === 'STANDBY'
            ? `${state.drone.id} returned autonomously and docked inside ${state.drone.stationName}.`
            : state.drone.phase === 'RETURNING'
              ? `Verification closed; ${state.edgeNode.id} uplink disconnected while ${state.drone.id} flies back via NTN QoD C2.`
              : isCyclone
                ? `${state.drone.id} inspecting ${state.tower.id} & CBD substation via ${state.edgeNode.id}.`
                : `${state.drone.id} (${bvlosDistanceKm} km) streaming to ${state.edgeNode.id} (${state.edgeNode.model}).`,
    },
  ];

  return (
    <aside
      aria-label="3-Tier Escalation and Decision Status"
      className="flex flex-col gap-5"
    >
      {/* 3-Tier Escalation Ladder */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1528]">
            3-Tier Escalation Ladder
          </h2>
          <span className="text-sm font-mono font-semibold text-slate-600 tabular-nums">
            Tier {state.tier}/3
          </span>
        </div>

        <div className="p-4 flex flex-col gap-3.5">
          {tiers.map((item) => {
            const Icon = item.icon;
            const isCurrent = state.tier === item.tier;
            const isFailed =
              (item.tier === 1 && state.towerOutageActive) ||
              (item.tier === 2 && state.canopyBlockageActive);

            return (
              <div
                key={item.tier}
                className={`p-4 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'bg-[#0064D2]/[0.06] border-[#0064D2]'
                    : isFailed
                      ? 'bg-red-50/70 border-red-200'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isCurrent
                          ? 'text-[#0064D2]'
                          : isFailed
                            ? 'text-[#DC2626]'
                            : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-base font-bold text-[#0B1528]">
                      {item.name}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-mono font-bold whitespace-nowrap ${
                      isCurrent
                        ? 'text-[#0064D2]'
                        : isFailed
                          ? 'text-[#DC2626]'
                          : 'text-slate-500'
                    }`}
                  >
                    {item.statusText}
                  </span>
                </div>

                <p className="text-base text-slate-700 mt-1.5 leading-snug">
                  {item.description}
                </p>

                <div className="mt-2 text-xs sm:text-sm font-mono text-slate-500">
                  {item.apis}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agentic AI Decision Rationale & Operator Verification */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="font-display text-lg font-bold text-[#0B1528] whitespace-nowrap">
            Simulated Decision Engine
          </h2>
          <span className="text-sm font-mono font-semibold text-slate-600 tabular-nums whitespace-nowrap shrink-0">
            Scenario Risk {state.falseAlarmProbabilityPct}%
          </span>
        </div>
        <p className="text-base text-slate-700 leading-relaxed">
          {state.agenticRationale}
        </p>

        {state.tier === 3 && (
          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col gap-3">
            <div className="flex items-center justify-between text-sm font-mono text-slate-600 tabular-nums">
              <span>Simulated QoD link:</span>
              <span className="font-bold text-[#0064D2]">
                {state.drone.qodLatencyMs} ms · 6.5 Mbps
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-mono text-slate-600 tabular-nums">
              <span>Simulated Edge AI:</span>
              <span className="font-bold text-[#6D28D9]">
                {state.edgeNode.id} · {state.edgeNode.confidencePct}% ({state.edgeNode.payloadSizeKb} KB)
              </span>
            </div>

            {state.drone.phase === 'ON_STATION' && state.verificationOutcome === 'PENDING_REVIEW' && (
              <div className="grid grid-cols-2 gap-2.5 mt-1">
                <button
                  type="button"
                  onClick={onConfirmHazard}
                  className="px-4 py-3 rounded-lg text-base font-semibold bg-[#D92D20] hover:bg-[#B42318] text-white transition-colors cursor-pointer"
                >
                  Confirm Hazard
                </button>
                <button
                  type="button"
                  onClick={onDismissFalseAlarm}
                  className="px-4 py-3 rounded-lg text-base font-semibold bg-slate-800 hover:bg-slate-900 text-white transition-colors cursor-pointer"
                >
                  Dismiss False Alarm
                </button>
              </div>
            )}

            {state.verificationOutcome === 'CONFIRMED_HAZARD' && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-base text-red-900">
                <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Active {state.hazardType} confirmed.</strong> Simulated dispatch to ({targetSensor.position.lat.toFixed(4)}, {targetSensor.position.lng.toFixed(4)}).
                </span>
              </div>
            )}

            {state.verificationOutcome === 'FALSE_ALARM' && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-base text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>False alarm dismissed.</strong> No dispatch in this scenario.
                </span>
              </div>
            )}

            {state.drone.phase === 'ON_STATION' && (
              <button
                type="button"
                onClick={onOpenThermalModal}
                className="w-full px-4 py-3 rounded-lg text-base font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1528] transition-colors cursor-pointer"
              >
                Open Dual Optical + Thermal Proof
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
