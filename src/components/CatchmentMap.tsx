import { ArrowRight } from 'lucide-react';
import type { SensorHardwareKind, SensorNode, SimulationState } from '../types/ecosync';
import { MapWeatherOverlay } from './MapWeatherOverlay';

interface CatchmentMapProps {
  state: SimulationState;
  onTriggerOutage: () => void;
  onTriggerCanopyBlockage: () => void;
  onOpenThermalModal: () => void;
  onReset: () => void;
}

function getSensorRingColor(sensor: SensorNode): string {
  if (sensor.status === 'DRONE_VERIFIED') return '#0064D2';
  if (sensor.link === 'NTN_BLOCKED') return '#DC2626';
  if (sensor.link === 'NTN_ORBITAL') return '#00A9E0';
  if (sensor.link === 'DEGRADED_5G') return '#F59E0B';
  if (sensor.link === 'CELLULAR_LOST') return '#DC2626';
  return '#16A34A';
}

function getSensorShortStatus(sensor: SensorNode): string {
  if (sensor.status === 'DRONE_VERIFIED') return 'UAV VERIFIED';
  if (sensor.link === 'NTN_BLOCKED') return 'NTN OCCLUDED';
  if (sensor.link === 'NTN_ORBITAL') return 'NTN ORBITAL';
  if (sensor.link === 'DEGRADED_5G') return 'DEGRADED 4G/5G';
  if (sensor.link === 'CELLULAR_LOST') return 'LOST · WARNING';
  return '5G NOMINAL';
}

function getSensorHeaderReading(sensor: SensorNode, hazardType: SimulationState['hazardType']): string {
  if (hazardType === 'bushfire') {
    return sensor.smokePpm > 100 ? `${sensor.id} · ${sensor.smokePpm}ppm` : `${sensor.id} · OK`;
  }
  if (hazardType === 'flood') {
    return sensor.waterLevelM > 3 ? `${sensor.id} · ${sensor.waterLevelM}m` : `${sensor.id} · OK`;
  }
  return sensor.gridVoltageV === 0 ? `${sensor.id} · 0V/${sensor.windKmh}k` : `${sensor.id} · 240V OK`;
}

function SensorHardwareIcon({
  hardwareKind,
  ringColor,
}: {
  hardwareKind: SensorHardwareKind;
  ringColor: string;
}) {
  switch (hardwareKind) {
    // Bushfire 1: Anemometer Wind & Weather Station Mast
    case 'WIND_MAST':
      return (
        <g>
          <line x1="0" y1="-15" x2="0" y2="17" stroke="#CBD5E1" strokeWidth="2.4" />
          <line x1="-13" y1="-12" x2="13" y2="-12" stroke="#E2E8F0" strokeWidth="1.8" />
          <circle cx="-13" cy="-12" r="3" fill="#38BDF8" stroke="#F8FAFC" strokeWidth="1" />
          <circle cx="13" cy="-12" r="3" fill="#38BDF8" stroke="#F8FAFC" strokeWidth="1" />
          <circle cx="0" cy="-16" r="2.6" fill="#BAE6FD" stroke="#F8FAFC" strokeWidth="1" />
          <polygon points="-11,-3 -4,-6 -4,0" fill="#FACC15" />
          <rect x="-6" y="2" width="12" height="10" rx="2" fill="#F8FAFC" stroke="#475569" strokeWidth="1.2" />
          <circle cx="0" cy="7" r="2.3" fill={ringColor} />
        </g>
      );

    // Bushfire 2 (Target): Thermal IR & Smoke Particulate Camera Pod
    case 'THERMAL_CAM':
      return (
        <g>
          <line x1="0" y1="-12" x2="0" y2="17" stroke="#94A3B8" strokeWidth="2.5" />
          <polygon points="-14,-11 4,-18 9,-11 -9,-4" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.2" />
          <line x1="8" y1="-2" x2="8" y2="-18" stroke="#E2E8F0" strokeWidth="1.6" />
          <circle cx="8" cy="-19" r="2.2" fill={ringColor} />
          <rect x="-9" y="-2" width="18" height="13" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1.2" />
          <circle cx="-3" cy="4.5" r="3.2" fill="#0F172A" stroke="#F97316" strokeWidth="1.2" />
          <circle cx="4.5" cy="4.5" r="2.6" fill={ringColor} />
        </g>
      );

    // Bushfire 3: Timberline Directional Mesh Repeater
    case 'MESH_REPEATER':
      return (
        <g>
          <line x1="-3" y1="-16" x2="-3" y2="16" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="3" y1="-16" x2="3" y2="16" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="-13" y1="-12" x2="13" y2="-12" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="-10" y1="-6" x2="10" y2="-6" stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" />
          <line x1="-7" y1="0" x2="7" y2="0" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="-7" y="4" width="14" height="10" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
          <circle cx="0" cy="9" r="2.4" fill={ringColor} />
        </g>
      );

    // Flood 1 (SEN-01): Riverbank Ultrasonic Stilling-Well Gauge
    case 'WEIR_GAUGE':
      return (
        <g>
          <rect x="-10" y="-8" width="7" height="24" rx="1.5" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
          <path d="M -6 -8 L -6 -15 L 9 -15 L 9 -9" fill="none" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="5,-9 13,-9 11,-4 7,-4" fill="#FACC15" />
          <path d="M 5 0 Q 9 3 13 0" fill="none" stroke="#38BDF8" strokeWidth="1.4" />
          <path d="M 3 5 Q 9 9 15 5" fill="none" stroke="#38BDF8" strokeWidth="1.4" />
          <path d="M -14 14 Q -6 11 0 14 T 14 14" fill="none" stroke={ringColor} strokeWidth="1.8" />
        </g>
      );

    // Flood 2 (Target): Stormwater Culvert Radar & Submerged Pressure Pod
    case 'CULVERT_RADAR':
      return (
        <g>
          <circle cx="0" cy="-14" r="3" fill={ringColor} />
          <path d="M -11 -4 C -11 -13, 11 -13, 11 -4 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.2" />
          <rect x="-12" y="-4" width="24" height="5" rx="1.5" fill="#94A3B8" />
          <path d="M -6 5 Q 0 9 6 5" fill="none" stroke="#FACC15" strokeWidth="1.5" />
          <path d="M -9 10 Q 0 15 9 10" fill="none" stroke="#FDE047" strokeWidth="1.5" />
          <rect x="-4" y="12" width="8" height="6" rx="1.5" fill={ringColor} stroke="#0B1528" strokeWidth="1" />
        </g>
      );

    // Flood 3: Tipping-Bucket Rain Gauge & Floating Spillway Buoy
    case 'RAIN_BUOY':
      return (
        <g>
          <polygon points="-14,-11 -4,-11 -6,-5 -12,-5" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.1" />
          <rect x="-12" y="-5" width="6" height="12" rx="1" fill="#E2E8F0" stroke="#475569" strokeWidth="1.1" />
          <line x1="7" y1="-15" x2="7" y2="5" stroke="#E2E8F0" strokeWidth="1.8" />
          <circle cx="7" cy="-16" r="2.2" fill={ringColor} />
          <ellipse cx="7" cy="9" rx="9" ry="4.5" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />
          <path d="M -14 15 Q -5 12 4 15 T 16 15" fill="none" stroke="#7DD3FC" strokeWidth="1.6" />
        </g>
      );

    // Cyclone 1 (SEN-01): Coastal Gale Ultrasonic Anemometer & Barometer Mast
    case 'ANEMOMETER_METRO':
      return (
        <g>
          <line x1="0" y1="-16" x2="0" y2="17" stroke="#CBD5E1" strokeWidth="2.4" />
          <path d="M -12 -11 L 12 -11" stroke="#A78BFA" strokeWidth="2" />
          <circle cx="-12" cy="-11" r="3" fill="#DDD6FE" />
          <circle cx="12" cy="-11" r="3" fill="#DDD6FE" />
          <path d="M -9 -3 Q 0 -7 9 -3" fill="none" stroke="#38BDF8" strokeWidth="1.6" />
          <rect x="-7" y="1" width="14" height="12" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
          <circle cx="0" cy="7" r="2.6" fill={ringColor} />
        </g>
      );

    // Cyclone 2 (Target SEN-02): CBD Cell-Tower Tilt & Mains Grid Telemetry Node
    case 'CELL_INFRA_CAM':
      return (
        <g>
          <rect x="-10" y="-12" width="20" height="24" rx="3" fill="#1E293B" stroke="#C4B5FD" strokeWidth="1.4" />
          <line x1="-6" y1="-12" x2="-6" y2="-18" stroke="#E2E8F0" strokeWidth="1.6" />
          <line x1="6" y1="-12" x2="6" y2="-18" stroke="#E2E8F0" strokeWidth="1.6" />
          <circle cx="6" cy="-19" r="2" fill={ringColor} />
          <polygon points="-2,-6 3,-6 0,0 5,0 -3,9 -1,2 -5,2" fill="#FACC15" />
          <circle cx="-5" cy="-6" r="2" fill="#38BDF8" />
        </g>
      );

    // Cyclone 3 (SEN-03): Substation Transformer & Backhaul Fiber Continuity Pod
    case 'POWER_GRID':
    default:
      return (
        <g>
          <rect x="-12" y="-8" width="24" height="19" rx="2.5" fill="#F8FAFC" stroke="#334155" strokeWidth="1.2" />
          <line x1="-7" y1="-15" x2="-7" y2="-8" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="0" y1="-16" x2="0" y2="-8" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="7" y1="-15" x2="7" y2="-8" stroke="#94A3B8" strokeWidth="2.5" />
          <polygon points="0,-4 4,-4 1,1 5,1 -2,8 0,3 -4,3" fill="#F59E0B" />
          <circle cx="-7" cy="4" r="2.2" fill={ringColor} />
        </g>
      );
  }
}

export function CatchmentMap({
  state,
  onTriggerOutage,
  onTriggerCanopyBlockage,
  onOpenThermalModal,
  onReset,
}: CatchmentMapProps) {
  const targetSensor = state.sensors.find((s) => s.id === state.targetSensorId)!;
  const isFire = state.hazardType === 'bushfire';
  const isFlood = state.hazardType === 'flood';
  const isCyclone = state.hazardType === 'cyclone';

  const satelliteOrigin = isFire
    ? { x: 1055, y: 74 }
    : isFlood
      ? { x: 775, y: 68 }
      : { x: 740, y: 66 };

  const ntnGroundArc = isFire
    ? `M ${satelliteOrigin.x - 10} ${satelliteOrigin.y + 18} Q 1050 205 ${targetSensor.position.x} ${targetSensor.position.y - 24}`
    : isFlood
      ? `M ${satelliteOrigin.x - 10} ${satelliteOrigin.y + 18} Q 765 155 ${targetSensor.position.x} ${targetSensor.position.y - 24}`
      : `M ${satelliteOrigin.x - 10} ${satelliteOrigin.y + 18} Q 715 160 ${targetSensor.position.x} ${targetSensor.position.y - 24}`;

  const ntnDroneArc = `M ${satelliteOrigin.x - 10} ${satelliteOrigin.y + 18} Q ${(satelliteOrigin.x + state.drone.currentPosition.x) / 2} 105 ${state.drone.currentPosition.x} ${state.drone.currentPosition.y - 10}`;

  const droneEdgeArc = isFire
    ? `M ${state.drone.currentPosition.x} ${state.drone.currentPosition.y + 12} Q ${(state.drone.currentPosition.x + state.edgeNode.position.x) / 2 - 20} 375 ${state.edgeNode.position.x} ${state.edgeNode.position.y - 28}`
    : isFlood
      ? `M ${state.drone.currentPosition.x} ${state.drone.currentPosition.y - 12} Q ${(state.drone.currentPosition.x + state.edgeNode.position.x) / 2} 90 ${state.edgeNode.position.x} ${state.edgeNode.position.y - 28}`
      : `M ${state.drone.currentPosition.x} ${state.drone.currentPosition.y - 12} Q ${(state.drone.currentPosition.x + state.edgeNode.position.x) / 2} 68 ${state.edgeNode.position.x} ${state.edgeNode.position.y - 28}`;

  const flowSteps = [
    {
      num: '01',
      title: 'Normal 5G Grid',
      subtitle: state.stepIndex > 0 ? 'Tier 1 · Reset' : 'Tier 1 · Cellular',
      active: state.stepIndex === 0,
      done: state.stepIndex > 0,
      onClick: onReset,
    },
    {
      num: '02',
      title: isCyclone ? 'Power Blackout & Outage' : 'Spike & Outage',
      subtitle: 'Signal → Tier 2 NTN',
      active: state.stepIndex === 1,
      done: state.stepIndex > 1,
      disabled: state.towerOutageActive,
      onClick: onTriggerOutage,
    },
    {
      num: '03',
      title: isFire
        ? 'Canopy Block & Launch'
        : isFlood
          ? 'Storm Occlusion & Launch'
          : 'Eyewall Block & Infra UAV',
      subtitle: 'Decision → Tier 3 UAV',
      active: state.stepIndex === 2,
      done: state.stepIndex > 2,
      disabled: state.tier === 3,
      onClick: onTriggerCanopyBlockage,
    },
    {
      num: '04',
      title: isCyclone ? 'Infra Damage Proof' : 'Aerial Visual Proof',
      subtitle: state.stepIndex < 3 ? 'Available on arrival' : 'Action → Verify',
      active: state.stepIndex >= 3,
      done: state.verificationOutcome === 'CONFIRMED_HAZARD' || state.verificationOutcome === 'FALSE_ALARM',
      disabled: state.drone.phase !== 'ON_STATION',
      onClick: onOpenThermalModal,
    },
  ];

  const mapBgColor = isFire
    ? '#071A11'
    : isFlood
      ? '#231B08'
      : state.powerOutageActive
        ? '#070B14'
        : '#0F172A';

  const statusStripClass = isFire
    ? 'bg-[#06150D] border-t border-emerald-950'
    : isFlood
      ? 'bg-[#1A1305] border-t border-amber-950'
      : 'bg-[#060913] border-t border-slate-800';

  const headerTintClass = isFire
    ? 'bg-emerald-50/45'
    : isFlood
      ? 'bg-amber-50/55'
      : 'bg-violet-50/50';

  return (
    <section
      aria-label="Full-Width Regional Catchment GIS Tactical Map"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
    >
      {/* Top Interactive Judge Story Flow Stepper */}
      <div className={`px-5 py-3 border-b border-slate-200 ${headerTintClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1528]">
              {state.regionTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-mono tabular-nums mt-0.5">
              {state.regionCode} · {state.regionBounds}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-sm sm:text-base font-semibold text-slate-700">
            <span className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#16A34A]" />
              4G/5G
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#00A9E0]" />
              Satellite NTN (Radiating)
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#DC2626]" />
              Outage / Hazard
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#F59E0B]" />
              BVLOS Drone
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#8B5CF6]" />
              Edge-AI (Fiber)
            </span>
          </div>
        </div>

        {/* 4-Step Interactive Progression Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {flowSteps.map((step, idx) => (
            <button
              key={step.num}
              type="button"
              onClick={step.onClick}
              disabled={step.disabled}
              className={`text-left px-4 py-2.5 rounded-xl border transition-colors duration-75 cursor-pointer disabled:cursor-default flex items-center justify-between gap-3 ${
                step.active
                  ? 'bg-[#0064D2] border-[#0064D2] text-white shadow-sm'
                  : step.done
                    ? 'bg-[#0064D2]/[0.08] border-[#0064D2]/35 text-[#0B1528] hover:bg-[#0064D2]/15'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#0064D2]/50 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`text-xs sm:text-sm font-mono font-semibold ${
                    step.active ? 'text-sky-200' : 'text-[#0064D2]'
                  }`}
                >
                  STEP {step.num} · {step.subtitle}
                </div>
                <div className="text-base font-bold truncate mt-0.5">{step.title}</div>
              </div>
              {idx < 3 && (
                <ArrowRight
                  className={`w-4 h-4 shrink-0 ${
                    step.active ? 'text-white' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Full-Width 1280x540 Tactical SVG GIS Map */}
      <div
        className="relative select-none"
        style={{ backgroundColor: mapBgColor }}
        data-testid="catchment-gis-map"
        data-hazard-theme={state.hazardType}
      >
        <svg
          viewBox="0 0 1280 540"
          className="w-full h-auto block"
          role="img"
          aria-label={
            isFire
              ? 'Full-width green alpine forest GIS map of East Gippsland showing solar sensor stations, Telstra tower TWR-GIPPS-04, Edge-AI compute node EDGE-AI-01, LEO satellite, and Drone-in-a-Box UAV-BOX-01'
              : isFlood
                ? 'Full-width yellow river and stormwater floodplain GIS map of Riverina showing hydrological sensors, Telstra towers TWR-RIV-09 and TWR-RIV-09B, Edge-AI compute node EDGE-AI-02, LEO satellite, and Drone-in-a-Box UAV-BOX-02'
                : 'Full-width metropolitan coastal city GIS map of Townsville showing power blackout grid, Telstra towers TWR-METRO-07 and TWR-METRO-07B, Edge-AI compute node EDGE-AI-03, LEO satellite, and Drone-in-a-Box UAV-BOX-03'
          }
        >
          <defs>
            {/* Bushfire Forest Topographic Map Grid */}
            <pattern id="fireSubGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#0C2A1B" strokeWidth="0.7" />
            </pattern>
            <pattern id="fireMajorGrid" width="64" height="64" patternUnits="userSpaceOnUse">
              <rect width="64" height="64" fill="url(#fireSubGrid)" />
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#184C31" strokeWidth="1.2" />
            </pattern>

            {/* Floodplain Hydrological Survey Map Grid */}
            <pattern id="floodSubGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#32260B" strokeWidth="0.7" />
            </pattern>
            <pattern id="floodMajorGrid" width="64" height="64" patternUnits="userSpaceOnUse">
              <rect width="64" height="64" fill="url(#floodSubGrid)" />
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#574214" strokeWidth="1.2" />
            </pattern>

            {/* Cyclone Metropolitan City CAD Street Grid */}
            <pattern id="metroSubGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path
                d="M 16 0 L 0 0 0 16"
                fill="none"
                stroke={state.powerOutageActive ? '#111827' : '#1E293B'}
                strokeWidth="0.7"
              />
            </pattern>
            <pattern id="metroMajorGrid" width="64" height="64" patternUnits="userSpaceOnUse">
              <rect width="64" height="64" fill="url(#metroSubGrid)" />
              <path
                d="M 64 0 L 0 0 0 64"
                fill="none"
                stroke={state.powerOutageActive ? '#1E293B' : '#334155'}
                strokeWidth="1.2"
              />
            </pattern>

            <radialGradient id="wideTowerNominalGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isFire ? '#22C55E' : '#00A9E0'} stopOpacity="0.22" />
              <stop offset="80%" stopColor="#00A9E0" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#0064D2" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="wideTowerOutageGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0.30" />
              <stop offset="78%" stopColor="#DC2626" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="wideHazardHeatGrad" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isFire ? '#F97316' : isFlood ? '#FACC15' : '#8B5CF6'}
                stopOpacity="0.56"
              />
              <stop
                offset="65%"
                stopColor={isFire ? '#DC2626' : isFlood ? '#CA8A04' : '#6D28D9'}
                stopOpacity="0.22"
              />
              <stop offset="100%" stopColor={mapBgColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Base Tactical Terrain + Distinct Theme Map Grid */}
          <rect width="1280" height="540" fill={mapBgColor} />
          <rect
            width="1280"
            height="540"
            fill={
              isFire
                ? 'url(#fireMajorGrid)'
                : isFlood
                  ? 'url(#floodMajorGrid)'
                  : 'url(#metroMajorGrid)'
            }
          />

          {/* GIS Map Grid Edge Reference Coordinates */}
          <g
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            fill={isFire ? '#4ADE80' : isFlood ? '#FDE047' : '#A78BFA'}
            opacity="0.58"
          >
            <text x="128" y="16">{isFire ? '148.42°E' : isFlood ? '147.33°E' : '146.81°E'}</text>
            <text x="512" y="16">{isFire ? '148.44°E' : isFlood ? '147.35°E' : '146.82°E'}</text>
            <text x="896" y="16">{isFire ? '148.46°E' : isFlood ? '147.38°E' : '146.83°E'}</text>
            <text x="1180" y="16">{isFire ? '148.47°E' : isFlood ? '147.39°E' : '146.84°E'}</text>
            <text x="10" y="124">{isFire ? '37.72°S' : isFlood ? '35.11°S' : '19.25°S'}</text>
            <text x="10" y="316">{isFire ? '37.74°S' : isFlood ? '35.13°S' : '19.26°S'}</text>
            <text x="10" y="444">{isFire ? '37.75°S' : isFlood ? '35.15°S' : '19.27°S'}</text>
          </g>

          {/* THEME-SPECIFIC GEOGRAPHY & LANDMARKS */}
          {isFire && (
            <g>
              <path
                d="M -20 120 Q 220 65 465 140 T 910 95 L 1300 185 L 1300 -20 L -20 -20 Z"
                fill="#0B2417"
                opacity="0.72"
              />
              <path
                d="M -20 95 Q 250 55 480 125 T 930 100 T 1300 165"
                fill="none"
                stroke="#1E5D3C"
                strokeWidth="1.6"
              />
              <path
                d="M -20 215 Q 290 175 550 245 T 1010 215 T 1300 270"
                fill="none"
                stroke="#1E5D3C"
                strokeWidth="1.6"
              />
              <path
                d="M -20 390 Q 330 340 610 415 T 1060 385 T 1300 440"
                fill="none"
                stroke="#1B5336"
                strokeWidth="1.6"
              />

              <path
                d="M 755 210 Q 890 170 1045 225 Q 1145 305 1075 420 Q 920 470 785 410 Q 715 315 755 210 Z"
                fill="#0D3320"
                stroke="#22C55E"
                strokeWidth="1.5"
                strokeDasharray="6 5"
                opacity="0.92"
              />
              <path
                d="M -20 495 Q 250 430 560 475 T 1300 415 L 1300 560 L -20 560 Z"
                fill="#092115"
                opacity="0.72"
              />
              <path
                d="M -20 315 Q 290 275 595 335 T 1300 295"
                fill="none"
                stroke="#184C31"
                strokeWidth="1.4"
              />

              {[
                { x: 795, y: 265, s: 1.0 },
                { x: 840, y: 230, s: 0.9 },
                { x: 985, y: 245, s: 1.05 },
                { x: 1045, y: 295, s: 0.95 },
                { x: 825, y: 375, s: 0.9 },
                { x: 1005, y: 388, s: 1.0 },
                { x: 265, y: 120, s: 0.85 },
                { x: 485, y: 445, s: 0.9 },
                { x: 240, y: 395, s: 0.85 },
                { x: 1170, y: 395, s: 0.9 },
                { x: 112, y: 128, s: 0.9 },
                { x: 540, y: 105, s: 0.85 },
                { x: 645, y: 405, s: 0.95 },
                { x: 720, y: 465, s: 0.9 },
                { x: 1185, y: 235, s: 0.95 },
                { x: 1125, y: 475, s: 0.85 },
              ].map((tree, idx) => (
                <g
                  key={`tree-${idx}`}
                  transform={`translate(${tree.x}, ${tree.y}) scale(${tree.s})`}
                  opacity="0.74"
                >
                  <polygon points="0,-20 -11,-2 11,-2" fill="#166534" stroke="#4ADE80" strokeWidth="0.9" />
                  <polygon points="0,-11 -14,9 14,9" fill="#14532D" stroke="#22C55E" strokeWidth="0.9" />
                  <rect x="-2" y="9" width="4" height="6" fill="#78350F" />
                </g>
              ))}
              <text
                x="925"
                y="462"
                textAnchor="middle"
                fill="#86EFAC"
                fontSize="12.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                DENSE EUCALYPTUS CANOPY ZONE
              </text>

              <path
                d="M 55 150 L 165 285 L 615 225 L 1225 145"
                fill="none"
                stroke="#78716C"
                strokeWidth="3.2"
                strokeDasharray="8 6"
                opacity="0.75"
              />
              <path
                d="M 225 535 C 335 425, 470 355, 625 322 C 795 288, 975 315, 1295 268"
                fill="none"
                stroke="#57534E"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.6"
              />
              <path
                d="M 225 535 C 335 425, 470 355, 625 322 C 795 288, 975 315, 1295 268"
                fill="none"
                stroke="#A8A29E"
                strokeWidth="2"
                strokeDasharray="10 7"
                opacity="0.72"
              />
              <text
                x="1165"
                y="254"
                textAnchor="middle"
                fill="#D6D3D1"
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                ALPINE RIDGE FIRE TRAIL
              </text>
            </g>
          )}

          {isFlood && (
            <g>
              <path
                d="M -20 140 Q 280 115 540 165 T 1300 130 L 1300 390 Q 910 360 540 430 T -20 385 Z"
                fill="#2E230B"
                opacity="0.72"
              />
              <path
                d="M -20 105 Q 320 80 580 135 T 1300 110"
                fill="none"
                stroke="#71581D"
                strokeWidth="1.5"
              />
              <path
                d="M -20 425 Q 360 385 690 445 T 1300 410"
                fill="none"
                stroke="#71581D"
                strokeWidth="1.5"
              />

              <path
                d="M 560 165 Q 725 140 865 195 Q 910 275 835 335 Q 690 375 565 315 Q 515 245 560 165 Z"
                fill="#3E2E0B"
                stroke="#EAB308"
                strokeWidth="1.6"
                strokeDasharray="6 5"
                opacity="0.95"
              />
              {state.towerOutageActive && (
                <ellipse
                  cx="715"
                  cy="245"
                  rx="135"
                  ry="80"
                  fill="#CA8A04"
                  opacity="0.34"
                />
              )}

              <path
                d="M -20 165 C 140 165, 210 215, 360 225 C 510 235, 595 250, 715 248 C 865 246, 985 365, 1300 430"
                fill="none"
                stroke="#78350F"
                strokeWidth={state.towerOutageActive ? '46' : '34'}
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M -20 165 C 140 165, 210 215, 360 225 C 510 235, 595 250, 715 248 C 865 246, 985 365, 1300 430"
                fill="none"
                stroke="#CA8A04"
                strokeWidth={state.towerOutageActive ? '34' : '24'}
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 410 540 C 470 445, 570 340, 715 248"
                fill="none"
                stroke="#A16207"
                strokeWidth={state.towerOutageActive ? '24' : '16'}
                strokeLinecap="round"
                opacity="0.82"
              />
              <path
                d="M -20 165 C 140 165, 210 215, 360 225 C 510 235, 595 250, 715 248 C 865 246, 985 365, 1300 430"
                fill="none"
                stroke="#FACC15"
                strokeWidth="3"
                strokeDasharray="14 9"
                className="animate-dash-flow"
                opacity="0.78"
              />
              <path
                d="M 410 540 C 470 445, 570 340, 715 248"
                fill="none"
                stroke="#FDE047"
                strokeWidth="2.2"
                strokeDasharray="10 8"
                className="animate-dash-flow"
                opacity="0.7"
              />

              <path
                d="M 45 455 L 480 400 L 890 335 L 1225 255"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="4"
                strokeDasharray="10 6"
                opacity="0.72"
              />
              <g transform="translate(668, 245)">
                <rect x="-8" y="-20" width="16" height="40" rx="2" fill="#475569" stroke="#CBD5E1" strokeWidth="1.5" />
                <line x1="-8" y1="-8" x2="8" y2="-8" stroke="#FDE047" strokeWidth="1.5" />
                <line x1="-8" y1="8" x2="8" y2="8" stroke="#FDE047" strokeWidth="1.5" />
              </g>

              <text
                x="715"
                y="366"
                textAnchor="middle"
                fill="#FDE047"
                fontSize="12.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                STORMWATER CULVERT &amp; OVERFLOW ZONE
              </text>
              <text
                x="125"
                y="122"
                fill="#FDE68A"
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                YELLOW FLOODPLAIN RIVER
              </text>
            </g>
          )}

          {isCyclone && (
            <g>
              {/* Coral Sea Coastal Harbor Zone on Left */}
              <path
                d="M 0 0 L 148 0 Q 178 135 142 275 Q 112 405 162 540 L 0 540 Z"
                fill={state.powerOutageActive ? '#08182E' : '#0C2D4D'}
                opacity="0.9"
              />
              <path
                d="M 148 0 Q 178 135 142 275 Q 112 405 162 540"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                opacity="0.7"
              />
              <text
                x="68"
                y="265"
                textAnchor="middle"
                fill="#7DD3FC"
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                CORAL SEA
              </text>
              <text
                x="68"
                y="281"
                textAnchor="middle"
                fill="#7DD3FC"
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                HARBOR
              </text>

              {/* Metropolitan Arterial Streets & City Blocks */}
              <g
                stroke={state.powerOutageActive ? '#1E293B' : '#475569'}
                strokeWidth="8"
                opacity="0.78"
              >
                <line x1="175" y1="150" x2="1280" y2="150" />
                <line x1="155" y1="305" x2="1280" y2="305" />
                <line x1="165" y1="470" x2="1280" y2="470" />
                <line x1="360" y1="0" x2="360" y2="540" />
                <line x1="570" y1="0" x2="570" y2="540" />
                <line x1="895" y1="0" x2="895" y2="540" />
              </g>
              {/* Street Center Markings */}
              <g
                stroke={state.powerOutageActive ? '#334155' : '#FACC15'}
                strokeWidth="1.5"
                strokeDasharray="10 8"
                opacity={state.powerOutageActive ? '0.35' : '0.68'}
              >
                <line x1="175" y1="150" x2="1280" y2="150" />
                <line x1="155" y1="305" x2="1280" y2="305" />
                <line x1="165" y1="470" x2="1280" y2="470" />
              </g>

              {/* Metropolitan CBD Real Icons for Stations, Hospital & Buildings (Lights ON in Step 1 -> BLACKOUT in Step 2+) */}
              {/* 1. CBD Civic & Fire Station (Station Icon) */}
              <g transform="translate(416, 198)" data-testid="cyclone-landmark-station-civic">
                <rect
                  x="-26"
                  y="-14"
                  width="52"
                  height="32"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0B1120' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.4"
                />
                <polygon
                  points="-30,-14 0,-27 30,-14"
                  fill={state.powerOutageActive ? '#111827' : '#334155'}
                  stroke={state.powerOutageActive ? '#475569' : '#94A3B8'}
                  strokeWidth="1.2"
                />
                <line x1="0" y1="-27" x2="0" y2="-35" stroke="#94A3B8" strokeWidth="1.6" />
                <circle cx="0" cy="-36" r="2.2" fill={state.powerOutageActive ? '#EF4444' : '#38BDF8'} />
                {/* Twin arched station bays */}
                <path d="M -18 18 L -18 3 A 6 6 0 0 1 -6 3 L -6 18 Z" fill={state.powerOutageActive ? '#1E293B' : '#FDE047'} opacity={state.powerOutageActive ? '0.6' : '0.85'} />
                <path d="M 6 18 L 6 3 A 6 6 0 0 1 18 3 L 18 18 Z" fill={state.powerOutageActive ? '#1E293B' : '#FDE047'} opacity={state.powerOutageActive ? '0.6' : '0.85'} />
                <rect x="-4" y="-8" width="8" height="7" rx="1" fill={state.powerOutageActive ? '#1E293B' : '#FACC15'} />
                <text
                  x="0"
                  y="30"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#64748B' : '#CBD5E1'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  CIVIC STN
                </text>
              </g>

              {/* 2. High-Rise Office Tower (Building Icon) */}
              <g transform="translate(514, 198)" data-testid="cyclone-landmark-building-tower">
                <rect
                  x="-20"
                  y="-26"
                  width="40"
                  height="46"
                  rx="2"
                  fill={state.powerOutageActive ? '#0B1120' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.4"
                />
                <rect
                  x="-12"
                  y="-34"
                  width="24"
                  height="8"
                  rx="1"
                  fill={state.powerOutageActive ? '#0F172A' : '#334155'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.1"
                />
                <line x1="0" y1="-34" x2="0" y2="-42" stroke="#94A3B8" strokeWidth="1.5" />
                <circle cx="0" cy="-43" r="2" fill={state.powerOutageActive ? '#DC2626' : '#FACC15'} />
                {/* Multi-story office window grid */}
                {[-19, -9, 1, 10].map((wy, rIdx) =>
                  [-13, -4, 5].map((wx, cIdx) => (
                    <rect
                      key={`tw-${rIdx}-${cIdx}`}
                      x={wx}
                      y={wy}
                      width="6"
                      height="5"
                      rx="0.8"
                      fill={state.powerOutageActive ? '#1E293B' : '#FDE047'}
                      opacity={state.powerOutageActive ? '0.45' : '0.88'}
                    />
                  ))
                )}
                <text
                  x="0"
                  y="32"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#64748B' : '#CBD5E1'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  TOWER BLK
                </text>
              </g>

              {/* 3. Telecom Exchange Building (Building Icon with Microwave Dish) */}
              <g transform="translate(645, 186)" data-testid="cyclone-landmark-building-exchange">
                <rect
                  x="-28"
                  y="-14"
                  width="56"
                  height="30"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0B1120' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.4"
                />
                {/* Rooftop HVAC + Parabolic Dish */}
                <rect x="-20" y="-21" width="14" height="7" rx="1" fill="#334155" stroke="#64748B" strokeWidth="1" />
                <path d="M 8 -14 L 12 -24" stroke="#94A3B8" strokeWidth="1.6" />
                <path d="M 5 -26 Q 15 -29 20 -20" fill="none" stroke="#38BDF8" strokeWidth="2" />
                <circle cx="14" cy="-23" r="1.8" fill={state.powerOutageActive ? '#EF4444' : '#22C55E'} />
                {/* Equipment louvers + backup LEDs */}
                {[-20, -7, 6, 17].map((lx, i) => (
                  <rect
                    key={`ex-${i}`}
                    x={lx}
                    y="-6"
                    width="6"
                    height="14"
                    rx="1"
                    fill={state.powerOutageActive ? '#1E293B' : '#38BDF8'}
                    opacity={state.powerOutageActive ? '0.5' : '0.72'}
                  />
                ))}
                <text
                  x="0"
                  y="27"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#64748B' : '#CBD5E1'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  EXCHANGE
                </text>
              </g>

              {/* 4. Regional Hospital (Hospital Icon with Medical Cross + Helipad) */}
              <g transform="translate(778, 198)" data-testid="cyclone-landmark-hospital">
                {/* Side Wings + Central Medical Tower */}
                <rect
                  x="-34"
                  y="-6"
                  width="68"
                  height="26"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0F172A' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#38BDF8' : '#7DD3FC'}
                  strokeWidth="1.3"
                />
                <rect
                  x="-18"
                  y="-22"
                  width="36"
                  height="42"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0B1528' : '#26354B'}
                  stroke={state.powerOutageActive ? '#38BDF8' : '#BAE6FD'}
                  strokeWidth="1.5"
                />
                {/* Emergency Backup-Lit Medical Cross Badge */}
                <rect x="-8" y="-16" width="16" height="16" rx="3" fill="#DC2626" stroke="#FEF2F2" strokeWidth="1" />
                <rect x="-2" y="-13" width="4" height="10" fill="#FFFFFF" />
                <rect x="-5" y="-10" width="10" height="4" fill="#FFFFFF" />
                {/* Wing emergency generator lights (stay cyan during blackout) */}
                {[-28, -22, 22, 28].map((wx, i) => (
                  <rect
                    key={`hw-${i}`}
                    x={wx - 2}
                    y="3"
                    width="4"
                    height="7"
                    rx="0.8"
                    fill="#38BDF8"
                    opacity={state.powerOutageActive ? '0.68' : '0.92'}
                  />
                ))}
                {/* Ambulance portico */}
                <rect x="-8" y="8" width="16" height="12" rx="1.5" fill="#0F294A" stroke="#38BDF8" strokeWidth="1" />
                <text
                  x="0"
                  y="32"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#7DD3FC' : '#E0F2FE'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  HOSPITAL
                </text>
              </g>

              {/* 5. Coral Sea Coast Guard & Port Station (Station Icon) */}
              <g transform="translate(418, 418)" data-testid="cyclone-landmark-station-port">
                <rect
                  x="-26"
                  y="-12"
                  width="52"
                  height="28"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0B1120' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.4"
                />
                {/* Lookout Watchtower & Radar Mast */}
                <rect
                  x="-10"
                  y="-24"
                  width="20"
                  height="12"
                  rx="1.5"
                  fill={state.powerOutageActive ? '#111827' : '#334155'}
                  stroke="#64748B"
                  strokeWidth="1.2"
                />
                <line x1="0" y1="-24" x2="0" y2="-34" stroke="#CBD5E1" strokeWidth="1.6" />
                <line x1="-8" y1="-31" x2="8" y2="-31" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                {/* Watchtower glass + dockside windows */}
                <rect
                  x="-7"
                  y="-21"
                  width="14"
                  height="5"
                  rx="1"
                  fill={state.powerOutageActive ? '#1E293B' : '#38BDF8'}
                />
                {[-18, -6, 6, 15].map((px, i) => (
                  <rect
                    key={`pw-${i}`}
                    x={px}
                    y="-3"
                    width="6"
                    height="9"
                    rx="1"
                    fill={state.powerOutageActive ? '#1E293B' : '#FDE047'}
                    opacity={state.powerOutageActive ? '0.45' : '0.85'}
                  />
                ))}
                <text
                  x="0"
                  y="28"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#64748B' : '#CBD5E1'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  PORT STN
                </text>
              </g>

              {/* 6. Townsville Metro Commercial Complex (Building Icon) */}
              <g transform="translate(652, 396)" data-testid="cyclone-landmark-building-mall">
                <rect
                  x="-38"
                  y="-12"
                  width="76"
                  height="30"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0B1120' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.4"
                />
                {/* Stepped glass atrium skylight */}
                <polygon
                  points="-24,-12 0,-25 24,-12"
                  fill={state.powerOutageActive ? '#111827' : '#0F294A'}
                  stroke={state.powerOutageActive ? '#334155' : '#38BDF8'}
                  strokeWidth="1.3"
                />
                {[-28, -14, 0, 14, 24].map((mx, i) => (
                  <rect
                    key={`mw-${i}`}
                    x={mx - 3}
                    y="-3"
                    width="7"
                    height="10"
                    rx="1"
                    fill={state.powerOutageActive ? '#1E293B' : '#FDE047'}
                    opacity={state.powerOutageActive ? '0.45' : '0.85'}
                  />
                ))}
                <text
                  x="0"
                  y="30"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#64748B' : '#CBD5E1'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  METRO COMPLEX
                </text>
              </g>

              {/* 7. East Transit & Fleet Depot (Station Icon) */}
              <g transform="translate(1134, 286)" data-testid="cyclone-landmark-station-depot">
                <rect
                  x="-34"
                  y="-10"
                  width="68"
                  height="28"
                  rx="2.5"
                  fill={state.powerOutageActive ? '#0B1120' : '#1E293B'}
                  stroke={state.powerOutageActive ? '#334155' : '#64748B'}
                  strokeWidth="1.4"
                />
                {/* Arched train/transit depot roof */}
                <path
                  d="M -36 -10 Q 0 -28 36 -10 Z"
                  fill={state.powerOutageActive ? '#111827' : '#334155'}
                  stroke={state.powerOutageActive ? '#475569' : '#94A3B8'}
                  strokeWidth="1.2"
                />
                <rect
                  x="-22"
                  y="-2"
                  width="18"
                  height="18"
                  rx="1.5"
                  fill={state.powerOutageActive ? '#1E293B' : '#FACC15'}
                  opacity={state.powerOutageActive ? '0.5' : '0.82'}
                />
                <rect
                  x="4"
                  y="-2"
                  width="18"
                  height="18"
                  rx="1.5"
                  fill={state.powerOutageActive ? '#1E293B' : '#FACC15'}
                  opacity={state.powerOutageActive ? '0.5' : '0.82'}
                />
                <text
                  x="0"
                  y="30"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#64748B' : '#CBD5E1'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  EAST DEPOT STN
                </text>
              </g>

              {/* Streetlights along arterial avenue (bright amber in Step 1, dark in power outage) */}
              {[290, 440, 660, 810, 1020].map((lx) => (
                <circle
                  key={`lamp-${lx}`}
                  cx={lx}
                  cy="305"
                  r={state.powerOutageActive ? '3' : '5.5'}
                  fill={state.powerOutageActive ? '#1E293B' : '#FACC15'}
                  opacity={state.powerOutageActive ? '0.6' : '0.85'}
                />
              ))}

              {/* CBD Municipal Power Substation (Transformer bushings + radiator fins) */}
              <g transform="translate(222, 390)" data-testid="cyclone-landmark-substation">
                <line x1="-18" y1="-28" x2="-18" y2="-20" stroke="#94A3B8" strokeWidth="3" />
                <line x1="0" y1="-29" x2="0" y2="-20" stroke="#94A3B8" strokeWidth="3" />
                <line x1="18" y1="-28" x2="18" y2="-20" stroke="#94A3B8" strokeWidth="3" />
                <circle cx="-18" cy="-29" r="2.6" fill={state.powerOutageActive ? '#EF4444' : '#38BDF8'} />
                <circle cx="0" cy="-30" r="2.6" fill={state.powerOutageActive ? '#EF4444' : '#38BDF8'} />
                <circle cx="18" cy="-29" r="2.6" fill={state.powerOutageActive ? '#EF4444' : '#38BDF8'} />
                <rect
                  x="-32"
                  y="-20"
                  width="64"
                  height="40"
                  rx="4"
                  fill={state.powerOutageActive ? '#450A0A' : '#0F294A'}
                  stroke={state.powerOutageActive ? '#EF4444' : '#22C55E'}
                  strokeWidth="1.8"
                />
                <line x1="-22" y1="-12" x2="-22" y2="12" stroke="#475569" strokeWidth="2" />
                <line x1="22" y1="-12" x2="22" y2="12" stroke="#475569" strokeWidth="2" />
                <polygon
                  points="-3,-10 5,-10 0,-1 7,-1 -4,11 -1,2 -6,2"
                  fill={state.powerOutageActive ? '#EF4444' : '#FACC15'}
                />
                <rect
                  x="-74"
                  y="24"
                  width="148"
                  height="24"
                  rx="4"
                  fill="#0B1528"
                  stroke={state.powerOutageActive ? '#EF4444' : '#22C55E'}
                  strokeWidth="1.4"
                />
                <text
                  x="0"
                  y="40"
                  textAnchor="middle"
                  fill={state.powerOutageActive ? '#FCA5A5' : '#86EFAC'}
                  fontSize="11.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {state.powerOutageActive ? 'SUB-CBD-01 · 0V OUT' : 'SUB-CBD-01 · 240V OK'}
                </text>
              </g>

              {/* Cyclone Wind Shear Bands during Outage */}
              {state.powerOutageActive && (
                <g stroke="#8B5CF6" strokeWidth="1.8" strokeDasharray="12 10" opacity="0.48" className="animate-dash-flow">
                  <path d="M 40 70 Q 380 25 760 95" fill="none" />
                  <path d="M 80 480 Q 480 435 920 505" fill="none" />
                  <path d="M 220 230 Q 620 185 1120 245" fill="none" />
                </g>
              )}

              <text
                x="460"
                y="128"
                textAnchor="middle"
                fill={state.powerOutageActive ? '#A78BFA' : '#CBD5E1'}
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {state.powerOutageActive
                  ? 'CBD POWER BLACKOUT · INFRA CHECK ACTIVE'
                  : 'TOWNSVILLE CBD METROPOLITAN GRID'}
              </text>
              <text
                x="560"
                y="495"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                FLINDERS ST ARTERIAL CORRIDOR
              </text>
            </g>
          )}

          {/* Cell Tower Coverage Sector + Animated RF Ripple */}
          <circle
            cx={state.tower.position.x}
            cy={state.tower.position.y}
            r={state.tower.coverageRadiusPx}
            fill={state.tower.operational ? 'url(#wideTowerNominalGrad)' : 'url(#wideTowerOutageGrad)'}
            stroke={state.tower.operational ? (isFire ? '#22C55E' : '#00A9E0') : '#DC2626'}
            strokeWidth="2"
            strokeDasharray={state.tower.operational ? '8 6' : '5 5'}
            opacity="0.9"
          />
          {state.tower.operational && (
            <circle
              cx={state.tower.position.x}
              cy={state.tower.position.y}
              r="64"
              fill="none"
              stroke={isFire ? '#4ADE80' : '#38BDF8'}
              strokeWidth="2"
              className="animate-radar-ripple"
            />
          )}

          {/* Secondary Small-Cell Mobile Tower Coverage Sector */}
          {state.secondaryTower && (
            <g>
              <circle
                cx={state.secondaryTower.position.x}
                cy={state.secondaryTower.position.y}
                r={state.secondaryTower.coverageRadiusPx}
                fill={
                  state.secondaryTower.operational
                    ? 'url(#wideTowerNominalGrad)'
                    : 'url(#wideTowerOutageGrad)'
                }
                stroke={state.secondaryTower.operational ? '#00A9E0' : '#DC2626'}
                strokeWidth="1.8"
                strokeDasharray={state.secondaryTower.operational ? '7 5' : '5 5'}
                opacity="0.88"
              />
              {state.secondaryTower.operational && (
                <circle
                  cx={state.secondaryTower.position.x}
                  cy={state.secondaryTower.position.y}
                  r="48"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.8"
                  className="animate-radar-ripple"
                />
              )}
            </g>
          )}

          {/* Hazard Plume / Flood Surge / Cyclone Blackout Halo around target sensor during outage */}
          {state.towerOutageActive && (
            <g>
              <circle
                cx={targetSensor.position.x}
                cy={targetSensor.position.y}
                r="105"
                fill="url(#wideHazardHeatGrad)"
              />
              <circle
                cx={targetSensor.position.x}
                cy={targetSensor.position.y}
                r="76"
                fill="none"
                stroke={isFire ? '#F97316' : isFlood ? '#FACC15' : '#A78BFA'}
                strokeWidth="2.2"
                className="animate-radar-ripple"
              />
            </g>
          )}

          {/* Dynamic Semi-Transparent Hazard Weather Overlay (Smoke Plumes / Rainfall / Wind Gusts) */}
          <MapWeatherOverlay state={state} />

          {/* Tier 1 Terrestrial Links & Degraded Unusable 4G/5G Signal Lines */}
          {state.sensors.map((sensor) => {
            const servingTower =
              state.secondaryTower && sensor.id === 'SEN-03'
                ? state.secondaryTower
                : state.tower;

            if (servingTower.operational && sensor.link === 'TERRESTRIAL_5G') {
              return (
                <line
                  key={`link-${sensor.id}`}
                  x1={servingTower.position.x}
                  y1={servingTower.position.y - (servingTower === state.secondaryTower ? 20 : 26)}
                  x2={sensor.position.x}
                  y2={sensor.position.y}
                  stroke="#00A9E0"
                  strokeWidth="2.5"
                  strokeDasharray="8 5"
                  className="animate-dash-flow"
                  opacity="0.88"
                />
              );
            }

            if (sensor.link === 'DEGRADED_5G') {
              return (
                <line
                  key={`link-${sensor.id}`}
                  x1={servingTower.position.x}
                  y1={servingTower.position.y - 26}
                  x2={sensor.position.x}
                  y2={sensor.position.y}
                  stroke="#F59E0B"
                  strokeWidth="1.8"
                  strokeDasharray="3 8"
                  opacity="0.65"
                />
              );
            }

            return null;
          })}

          {/* LEO Satellite Orbital Trajectory & Realistic Spacecraft Icon */}
          <path
            d={
              isFire
                ? 'M 730 22 Q 950 55 1175 130'
                : isFlood
                  ? 'M 470 28 Q 740 52 1030 115'
                  : 'M 445 28 Q 705 50 960 110'
            }
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            opacity="0.65"
          />
          <g transform={`translate(${satelliteOrigin.x}, ${satelliteOrigin.y})`}>
            <g data-testid="satellite-ntn-radiation">
              <circle
                r={state.tier >= 2 ? '64' : '56'}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={state.tier >= 2 ? '2.4' : '1.8'}
                strokeOpacity={state.tier >= 2 ? '0.9' : '0.68'}
                className="animate-radar-ripple"
              />
              <circle
                r={state.tier >= 2 ? '84' : '72'}
                fill="none"
                stroke="#7DD3FC"
                strokeWidth={state.tier >= 2 ? '1.8' : '1.3'}
                strokeDasharray="6 5"
                strokeOpacity={state.tier >= 2 ? '0.72' : '0.45'}
                className="animate-radar-ripple"
                style={{ animationDelay: '1.1s' }}
              />
              {/* Downward radiating RF wave arcs indicating active orbital transmission */}
              <path
                d="M -20 27 Q 0 38 20 27"
                fill="none"
                stroke="#38BDF8"
                strokeWidth={state.tier >= 2 ? '2.2' : '1.6'}
                strokeLinecap="round"
                opacity={state.tier >= 2 ? '0.95' : '0.65'}
              />
              <path
                d="M -30 37 Q 0 51 30 37"
                fill="none"
                stroke="#7DD3FC"
                strokeWidth={state.tier >= 2 ? '1.8' : '1.3'}
                strokeDasharray="4 3"
                strokeLinecap="round"
                opacity={state.tier >= 2 ? '0.85' : '0.48'}
              />
            </g>
            <circle r="38" fill="#0284C7" opacity="0.16" />
            <rect x="-46" y="-9" width="28" height="18" rx="2" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1.5" />
            <line x1="-37" y1="-9" x2="-37" y2="9" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="-27" y1="-9" x2="-27" y2="9" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="-46" y1="0" x2="-18" y2="0" stroke="#BAE6FD" strokeWidth="1" />

            <rect x="18" y="-9" width="28" height="18" rx="2" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1.5" />
            <line x1="27" y1="-9" x2="27" y2="9" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="37" y1="-9" x2="37" y2="9" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="18" y1="0" x2="46" y2="0" stroke="#BAE6FD" strokeWidth="1" />

            <rect x="-12" y="-12" width="24" height="24" rx="3" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5" />
            <line x1="-18" y1="0" x2="-12" y2="0" stroke="#E2E8F0" strokeWidth="2" />
            <line x1="12" y1="0" x2="18" y2="0" stroke="#E2E8F0" strokeWidth="2" />
            <path d="M -8 13 Q 0 22 8 13" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5" />
            <circle cx="0" cy="19" r="2.2" fill="#38BDF8" />

            <rect x="-66" y="-36" width="132" height="22" rx="4" fill="#0B1528" stroke="#38BDF8" strokeWidth="1.2" />
            <text
              x="0"
              y="-21"
              textAnchor="middle"
              fill="#E0F2FE"
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              LEO-NTN-AU-07
            </text>
          </g>

          {/* Tier 2 Orbital Relay Beam + Animated Data Packets */}
          {state.tier >= 2 && (
            <g>
              <path
                d={ntnGroundArc}
                fill="none"
                stroke={state.canopyBlockageActive ? '#EF4444' : '#38BDF8'}
                strokeWidth={state.canopyBlockageActive ? '2.5' : '3'}
                strokeDasharray="8 6"
                className={state.canopyBlockageActive ? '' : 'animate-dash-flow'}
                opacity={state.canopyBlockageActive ? '0.68' : '0.95'}
              />
              {!state.canopyBlockageActive && (
                <circle
                  r="5"
                  fill="#7DD3FC"
                  className="animate-packet-flow"
                  style={{ offsetPath: `path('${ntnGroundArc}')` }}
                />
              )}
              {state.canopyBlockageActive && (
                <g
                  transform={`translate(${targetSensor.position.x + (isFire ? 25 : 0)}, ${
                    targetSensor.position.y - 102
                  })`}
                >
                  <rect
                    x="-105"
                    y="-15"
                    width="210"
                    height="28"
                    rx="5"
                    fill="#450A0A"
                    stroke="#EF4444"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize="12.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    NTN OCCLUDED (-14 dB)
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Tier 3 Drone Flight Corridor, Prioritized NTN QoD C2 Link & Edge-AI Footage Analysis Stream */}
          {state.tier === 3 && (
            <g>
              <line
                x1={state.drone.homePosition.x}
                y1={state.drone.homePosition.y}
                x2={targetSensor.position.x}
                y2={targetSensor.position.y}
                stroke={state.drone.phase === 'RETURNING' ? '#38BDF8' : '#F59E0B'}
                strokeWidth="3"
                strokeDasharray="8 6"
                opacity="0.92"
              />
              {isCyclone && (
                <line
                  x1={targetSensor.position.x}
                  y1={targetSensor.position.y}
                  x2={state.tower.position.x}
                  y2={state.tower.position.y}
                  stroke="#A78BFA"
                  strokeWidth="2.4"
                  strokeDasharray="6 5"
                  className="animate-dash-flow"
                  opacity="0.88"
                />
              )}
              {state.drone.phase !== 'STANDBY' && (
                <>
                  <path
                    d={ntnDroneArc}
                    fill="none"
                    stroke="#00A9E0"
                    strokeWidth="2.8"
                    strokeDasharray="6 5"
                    className="animate-dash-flow"
                  />
                  <circle
                    r="4.5"
                    fill="#BAE6FD"
                    className="animate-packet-flow"
                    style={{ offsetPath: `path('${ntnDroneArc}')` }}
                  />

                  {/* UAV Footage Analysis Link to Fiber-Connected MEC Edge Compute Node (breaks when returning to box) */}
                  {state.drone.phase !== 'RETURNING' && (
                    <g data-testid="drone-edge-link">
                      <path
                        d={droneEdgeArc}
                        fill="none"
                        stroke="#A78BFA"
                        strokeWidth="2.8"
                        strokeDasharray="7 5"
                        className="animate-dash-flow"
                      />
                      <circle
                        r="4.8"
                        fill="#DDD6FE"
                        className="animate-packet-flow"
                        style={{ offsetPath: `path('${droneEdgeArc}')` }}
                      />
                    </g>
                  )}
                </>
              )}
            </g>
          )}

          {/* REALISTIC TELSTRA LATTICE CELL TOWER */}
          <g transform={`translate(${state.tower.position.x}, ${state.tower.position.y})`}>
            {isCyclone && state.tier === 3 && (
              <circle
                r="46"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="2.2"
                strokeDasharray="5 4"
                className="animate-radar-ripple"
              />
            )}
            <circle
              r="34"
              fill={state.tower.operational ? '#0F294A' : '#450A0A'}
              stroke={state.tower.operational ? '#00A9E0' : '#EF4444'}
              strokeWidth="2"
              opacity="0.92"
            />
            <path
              d="M -14 22 L -4 -22 L 4 -22 L 14 22 Z"
              fill="none"
              stroke={state.tower.operational ? '#E2E8F0' : '#FCA5A5'}
              strokeWidth="2"
            />
            <path
              d="M -12 14 L 10 4 M 12 14 L -10 4 M -9 2 L 7 -8 M 9 2 L -7 -8 M -6 -10 L 5 -18 M 6 -10 L -5 -18"
              stroke={state.tower.operational ? '#94A3B8' : '#F87171'}
              strokeWidth="1.4"
            />
            <rect x="-12" y="-26" width="5" height="12" rx="1" fill="#F8FAFC" />
            <rect x="-2.5" y="-28" width="5" height="14" rx="1" fill="#38BDF8" />
            <rect x="7" y="-26" width="5" height="12" rx="1" fill="#F8FAFC" />
            <circle cx="8" cy="-4" r="5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
            {!state.tower.operational && (
              <g>
                <line x1="-18" y1="-22" x2="18" y2="18" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="18" y1="-22" x2="-18" y2="18" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            )}
            <rect
              x="-88"
              y="38"
              width="176"
              height="26"
              rx="4"
              fill="#0B1528"
              stroke={state.tower.operational ? '#00A9E0' : '#EF4444'}
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="55"
              textAnchor="middle"
              fill={state.tower.operational ? '#E0F2FE' : '#FECACA'}
              fontSize="12.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {state.tower.operational
                ? `${state.tower.id} OK`
                : isCyclone && state.tier === 3
                  ? `${state.tower.id} · DMG CHECK`
                  : `${state.tower.id} DOWN`}
            </text>
          </g>

          {/* SECONDARY SMALLER MOBILE CELL TOWER */}
          {state.secondaryTower && (
            <g transform={`translate(${state.secondaryTower.position.x}, ${state.secondaryTower.position.y})`}>
              <g transform="scale(0.78)">
                <circle
                  r="31"
                  fill={state.secondaryTower.operational ? '#0F294A' : '#450A0A'}
                  stroke={state.secondaryTower.operational ? '#00A9E0' : '#EF4444'}
                  strokeWidth="2"
                  opacity="0.92"
                />
                <path
                  d="M -12 20 L -3 -20 L 3 -20 L 12 20 Z"
                  fill="none"
                  stroke={state.secondaryTower.operational ? '#E2E8F0' : '#FCA5A5'}
                  strokeWidth="2"
                />
                <path
                  d="M -10 12 L 8 2 M 10 12 L -8 2 M -7 0 L 6 -9 M 7 0 L -6 -9"
                  stroke={state.secondaryTower.operational ? '#94A3B8' : '#F87171'}
                  strokeWidth="1.4"
                />
                <rect x="-10" y="-24" width="4" height="10" rx="1" fill="#F8FAFC" />
                <rect x="-2" y="-26" width="4" height="12" rx="1" fill="#38BDF8" />
                <rect x="6" y="-24" width="4" height="10" rx="1" fill="#F8FAFC" />
                {!state.secondaryTower.operational && (
                  <g>
                    <line x1="-16" y1="-20" x2="16" y2="16" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="16" y1="-20" x2="-16" y2="16" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                )}
              </g>
              <rect
                x="-70"
                y="29"
                width="140"
                height="24"
                rx="4"
                fill="#0B1528"
                stroke={state.secondaryTower.operational ? '#00A9E0' : '#EF4444'}
                strokeWidth="1.4"
              />
              <text
                x="0"
                y="45"
                textAnchor="middle"
                fill={state.secondaryTower.operational ? '#E0F2FE' : '#FECACA'}
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {state.secondaryTower.operational
                  ? `${state.secondaryTower.id} OK`
                  : `${state.secondaryTower.id} DOWN`}
              </text>
            </g>
          )}

          {/* REALISTIC DRONE-IN-A-BOX HANGAR STATION */}
          <g transform={`translate(${state.drone.homePosition.x}, ${state.drone.homePosition.y})`}>
            <polygon points="-38,8 -22,-6 -22,12 -38,22" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.2" />
            <polygon points="38,8 22,-6 22,12 38,22" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.2" />
            <rect x="-20" y="-12" width="40" height="28" rx="4" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.8" />
            <polygon points="-14,2 -7,-8 7,-8 14,2 7,12 -7,12" fill="#0F172A" stroke="#22C55E" strokeWidth="1.5" />
            {state.tier === 3 && state.drone.phase !== 'STANDBY' ? (
              <path d="M -20 -12 L -28 -24 L 28 -24 L 20 -12" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
            ) : (
              <line x1="0" y1="-12" x2="0" y2="16" stroke="#64748B" strokeWidth="1.2" />
            )}
            <text
              x="0"
              y="5"
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              H
            </text>
            <rect
              x={state.tier === 3 && state.drone.phase === 'STANDBY' ? -72 : -56}
              y="22"
              width={state.tier === 3 && state.drone.phase === 'STANDBY' ? 144 : 112}
              height="24"
              rx="4"
              fill="#0B1528"
              stroke={state.tier === 3 && state.drone.phase === 'STANDBY' ? '#22C55E' : '#64748B'}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="38"
              textAnchor="middle"
              fill={state.tier === 3 && state.drone.phase === 'STANDBY' ? '#86EFAC' : '#E2E8F0'}
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {state.tier === 3 && state.drone.phase === 'STANDBY'
                ? `${state.drone.id} · DOCKED`
                : state.drone.id}
            </text>
          </g>

          {/* NON-INTERACTIVE SENSOR STATIONS WITH DISTINCT ROLE-SPECIFIC HARDWARE ICONS */}
          {state.sensors.map((sensor) => {
            const ringColor = getSensorRingColor(sensor);
            const hasWarning =
              sensor.link === 'CELLULAR_LOST' ||
              sensor.link === 'DEGRADED_5G' ||
              sensor.link === 'NTN_BLOCKED';
            return (
              <g
                key={sensor.id}
                transform={`translate(${sensor.position.x}, ${sensor.position.y})`}
                data-testid={`map-sensor-${sensor.id}`}
              >
                <circle
                  r="37"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  opacity="0.9"
                />
                <circle r="26" fill="#0B1528" stroke={ringColor} strokeWidth="2.4" opacity="0.96" />

                <SensorHardwareIcon hardwareKind={sensor.hardwareKind} ringColor={ringColor} />

                {/* Warning triangle badge on map marker when link is lost or degraded */}
                {hasWarning && (
                  <g transform="translate(20, -20)">
                    <polygon
                      points="0,-10 9.5,8 -9.5,8"
                      fill={sensor.link === 'DEGRADED_5G' ? '#F59E0B' : '#DC2626'}
                      stroke="#FEF2F2"
                      strokeWidth="1.3"
                    />
                    <text
                      x="0"
                      y="5.5"
                      textAnchor="middle"
                      fill="#0B1528"
                      fontSize="10.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="800"
                    >
                      !
                    </text>
                  </g>
                )}

                <rect
                  x="-78"
                  y="29"
                  width="156"
                  height="42"
                  rx="5"
                  fill="#0B1528"
                  stroke={ringColor}
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="46"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="13.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {getSensorHeaderReading(sensor, state.hazardType)}
                </text>
                <text
                  x="0"
                  y="63"
                  textAnchor="middle"
                  fill={
                    ringColor === '#16A34A'
                      ? '#86EFAC'
                      : ringColor === '#DC2626'
                        ? '#FCA5A5'
                        : ringColor === '#F59E0B'
                          ? '#FDE68A'
                          : '#7DD3FC'
                  }
                  fontSize="11.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {getSensorShortStatus(sensor)}
                </text>
              </g>
            );
          })}

          {/* FIBER-CONNECTED MEC EDGE-AI COMPUTE NODE (Static dark-fiber link, zero wireless radiation) */}
          <g
            transform={`translate(${state.edgeNode.position.x}, ${state.edgeNode.position.y})`}
            data-testid="edge-ai-node"
          >
            {/* Static Dark-Fiber Optic Trunk Line to Regional Core (No ripple or RF wave) */}
            <g data-testid="edge-ai-fiber-trunk">
              {isFire ? (
                <>
                  <line x1="-26" y1="0" x2="-122" y2="0" stroke="#6D28D9" strokeWidth="5" opacity="0.55" />
                  <line x1="-26" y1="0" x2="-122" y2="0" stroke="#C4B5FD" strokeWidth="1.8" />
                  <rect x="-74" y="-5" width="12" height="10" rx="2" fill="#0B1528" stroke="#A78BFA" strokeWidth="1.2" />
                </>
              ) : (
                <>
                  <line x1="26" y1="0" x2="122" y2="0" stroke="#6D28D9" strokeWidth="5" opacity="0.55" />
                  <line x1="26" y1="0" x2="122" y2="0" stroke="#C4B5FD" strokeWidth="1.8" />
                  <rect x="62" y="-5" width="12" height="10" rx="2" fill="#0B1528" stroke="#A78BFA" strokeWidth="1.2" />
                </>
              )}
              <line x1="0" y1="26" x2="0" y2="30" stroke="#A78BFA" strokeWidth="2.4" />
            </g>
            {/* Static Solid Fiber Ring (no animation) */}
            <circle
              r="32"
              fill="none"
              stroke="#7C3AED"
              strokeWidth="1.4"
              opacity="0.65"
            />
            <circle
              r="26"
              fill="#0B1528"
              stroke={
                state.edgeNode.status === 'PROOF_READY'
                  ? '#22C55E'
                  : state.edgeNode.status === 'ANALYZING_FOOTAGE'
                    ? '#A78BFA'
                    : '#8B5CF6'
              }
              strokeWidth="2.4"
              opacity="0.96"
            />
            {/* Fiber-optic rack chassis (no wireless antennas) */}
            <rect x="-6" y="-17" width="12" height="5" rx="1.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
            <circle cx="-2" cy="-14.5" r="1.2" fill="#22C55E" />
            <circle cx="2" cy="-14.5" r="1.2" fill="#38BDF8" />
            <rect x="-13" y="-11" width="26" height="23" rx="3" fill="#1E1B4B" stroke="#C4B5FD" strokeWidth="1.4" />
            <line x1="-9" y1="-4" x2="9" y2="-4" stroke="#6D28D9" strokeWidth="2" />
            <line x1="-9" y1="2" x2="9" y2="2" stroke="#6D28D9" strokeWidth="2" />
            <line x1="-9" y1="8" x2="9" y2="8" stroke="#6D28D9" strokeWidth="2" />
            <circle cx="-6" cy="-4" r="1.6" fill={state.edgeNode.status !== 'STANDBY' ? '#22C55E' : '#38BDF8'} />
            <circle cx="-6" cy="2" r="1.6" fill={state.edgeNode.status !== 'STANDBY' ? '#FACC15' : '#A78BFA'} />
            <circle cx="-6" cy="8" r="1.6" fill="#A78BFA" />
            <rect x="1" y="-7" width="8" height="17" rx="1.5" fill="#7C3AED" />
            <text
              x="5"
              y="4"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              AI
            </text>

            <rect
              x="-92"
              y="29"
              width="184"
              height="42"
              rx="5"
              fill="#0B1528"
              stroke={
                state.edgeNode.status === 'PROOF_READY'
                  ? '#22C55E'
                  : state.edgeNode.status === 'ANALYZING_FOOTAGE'
                    ? '#A78BFA'
                    : '#8B5CF6'
              }
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="46"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="12.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {state.edgeNode.id} · {state.tier === 3 ? `${state.edgeNode.payloadSizeKb} KB` : 'FIBER'}
            </text>
            <text
              x="0"
              y="63"
              textAnchor="middle"
              fill={
                state.edgeNode.status === 'PROOF_READY'
                  ? '#86EFAC'
                  : state.edgeNode.status === 'ANALYZING_FOOTAGE'
                    ? '#DDD6FE'
                    : '#C4B5FD'
              }
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {state.edgeNode.status === 'PROOF_READY'
                ? `FIBER · PROOF (${state.edgeNode.confidencePct}%)`
                : state.edgeNode.status === 'ANALYZING_FOOTAGE'
                  ? `FIBER · AI (${state.edgeNode.confidencePct}%)`
                  : 'STATIC FIBER · AI READY'}
            </text>
          </g>

          {/* REALISTIC QUADCOPTER BVLOS DRONE WITH SPINNING ROTORS */}
          {state.tier === 3 && state.drone.phase !== 'STANDBY' && (
            <g
              transform={`translate(${state.drone.currentPosition.x}, ${state.drone.currentPosition.y})`}
              style={{ transition: 'transform 240ms linear' }}
              data-testid="map-active-drone"
              data-drone-phase={state.drone.phase}
            >
              {state.drone.phase === 'ON_STATION' && (
                <polygon points="0,8 -38,62 38,62" fill="#FACC15" opacity="0.22" />
              )}

              <circle
                r="30"
                fill={state.drone.phase === 'RETURNING' ? '#00A9E0' : '#F59E0B'}
                opacity="0.18"
              />
              <line x1="-18" y1="-18" x2="18" y2="18" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
              <line x1="18" y1="-18" x2="-18" y2="18" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />

              {[
                { x: -18, y: -18, color: '#EF4444' },
                { x: 18, y: -18, color: '#22C55E' },
                { x: -18, y: 18, color: '#EF4444' },
                { x: 18, y: 18, color: '#22C55E' },
              ].map((r, idx) => (
                <g key={idx} transform={`translate(${r.x}, ${r.y})`}>
                  <circle r="9" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 3" className="animate-rotor-spin" />
                  <circle r="3" fill={r.color} />
                </g>
              ))}

              <rect
                x="-8"
                y="-10"
                width="16"
                height="20"
                rx="4"
                fill={state.drone.phase === 'RETURNING' ? '#00A9E0' : '#F59E0B'}
                stroke="#FEF3C7"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="4" r="3.5" fill="#0B1528" stroke="#FDE68A" strokeWidth="1.2" />

              <rect
                x="-84"
                y="-48"
                width="168"
                height="24"
                rx="4"
                fill={state.drone.phase === 'RETURNING' ? '#082F49' : '#451A03'}
                stroke={state.drone.phase === 'RETURNING' ? '#38BDF8' : '#F59E0B'}
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="-32"
                textAnchor="middle"
                fill={state.drone.phase === 'RETURNING' ? '#E0F2FE' : '#FEF3C7'}
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {state.drone.phase === 'ON_STATION'
                  ? 'UAV ON STATION'
                  : state.drone.phase === 'RETURNING'
                    ? `UAV ${Math.round((1 - state.drone.progress) * 100)}% RETURNING`
                    : `UAV ${Math.round(state.drone.progress * 100)}% EN ROUTE`}
              </text>
            </g>
          )}
        </svg>

        {/* Bottom Map Status Strip */}
        <div
          className={`px-5 py-3 ${statusStripClass} flex flex-wrap items-center justify-between gap-3 text-sm sm:text-[15px] font-mono text-slate-200 tabular-nums`}
        >
          <span className="whitespace-nowrap">
            ACTIVE LINK:{' '}
            <strong className="text-white">
              {state.tier === 1
                ? 'TIER 1 TERRESTRIAL 4G/5G'
                : state.tier === 2
                  ? 'TIER 2 LEO SATELLITE NTN'
                  : 'TIER 3 NTN + QoD BVLOS UAV'}
            </strong>
          </span>
          <span className="whitespace-nowrap">
            EDGE COMPUTE:{' '}
            <strong className="text-violet-300">{state.edgeNode.id}</strong> ·{' '}
            {state.edgeNode.model}
          </span>
          <span className="whitespace-nowrap">
            TARGET NODE: <strong className="text-white">{targetSensor.id}</strong> ·{' '}
            {targetSensor.geofenceVerified ? 'GEOFENCE VERIFIED (50m)' : 'UNVERIFIED'}
          </span>
        </div>
      </div>
    </section>
  );
}
