import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Gauge,
  MapPin,
  Network,
  Plane,
  Radio,
  Satellite,
  Search,
  ShieldAlert,
  Webhook,
} from 'lucide-react';
import type { EscalationTier } from '../types/ecosync';

type FocusMode = 'all' | EscalationTier;

interface TierApiItem {
  name: string;
  endpoint: string;
  purpose: string;
  icon: 'webhook' | 'activity' | 'mappin' | 'satellite' | 'compass' | 'search' | 'cpu' | 'gauge';
}

interface TierSpec {
  tier: EscalationTier;
  code: string;
  title: string;
  stage: string;
  unitCost: string;
  transport: string;
  triggerLabel: string;
  stopCondition: string;
  escalateCondition: string;
  apis: TierApiItem[];
}

const TIER_SPECS: TierSpec[] = [
  {
    tier: 1,
    code: 'TIER 01',
    title: 'Terrestrial 4G/5G & LTE-M',
    stage: 'SIGNAL · BASELINE',
    unitCost: '~$0.10 / blip',
    transport: 'Telstra 5G_SA / LTE-M Macro & Small Cell',
    triggerLabel: 'Nominal telemetry + pre-registered disconnect webhook',
    stopCondition: 'Transient <2m cellular blip recovers -> close event at Gate 1.',
    escalateCondition: 'Sustained drop + disconnectionCode pushed -> Escalate to Tier 2.',
    apis: [
      {
        name: 'IoT Loss of Connectivity API',
        endpoint: 'POST /subscriptions + WEBHOOK',
        purpose: 'Pre-armed sink receives near real-time disconnect callback & reason code.',
        icon: 'webhook',
      },
      {
        name: 'Network Availability API',
        endpoint: 'GET /network-availability/v1/status',
        purpose: 'Monitors regional cell health by suburb, postcode, and state.',
        icon: 'activity',
      },
    ],
  },
  {
    tier: 2,
    code: 'TIER 02',
    title: 'LEO Satellite / NTN Failover',
    stage: 'INSIGHT -> DECISION',
    unitCost: '~$1.50 / event',
    transport: '3GPP Rel-17 Direct-to-Cell LEO-NTN (640 ms)',
    triggerLabel: 'Tower outage verified + sensor anchored in 50m geofence',
    stopCondition: 'Ground NTN unobstructed & low false-alarm risk -> keep orbital telemetry.',
    escalateCondition: 'Ground NTN occluded (-14 dB) OR visual proof needed -> Escalate to Tier 3.',
    apis: [
      {
        name: 'Network Availability API',
        endpoint: 'OUTAGE_CRITICAL correlation',
        purpose: 'Correlates a disconnect with a reported regional outage.',
        icon: 'activity',
      },
      {
        name: 'Beta Location Verification 3.0.0',
        endpoint: 'POST /location-verification/verify',
        purpose: 'Illustrates a freshness limit for a location check within a 50 m geofence.',
        icon: 'mappin',
      },
      {
        name: 'Satellite / NTN Messaging API',
        endpoint: 'POST /ntn-connectivity/v1/messages',
        purpose: 'Models priority telemetry over satellite while the link is available.',
        icon: 'satellite',
      },
    ],
  },
  {
    tier: 3,
    code: 'TIER 03',
    title: 'BVLOS Drone + Fiber Edge-AI',
    stage: 'ACTION -> TEARDOWN',
    unitCost: '~$45 per check (modeled)',
    transport: 'Drone + example QoD profile -> Fiber-backed edge compute',
    triggerLabel: 'Need visual evidence and can fly safely',
    stopCondition: 'Officer reviews proof -> UAV docks and session/app are released.',
    escalateCondition: 'The duty officer decides whether to dispatch crews.',
    apis: [
      {
        name: 'Beta Location Retrieval 0.5.0',
        endpoint: 'POST /location-retrieval/retrieve',
        purpose: 'Models a location estimate and uncertainty for the review area.',
        icon: 'compass',
      },
      {
        name: 'Simple Edge Discovery + App Mgmt',
        endpoint: 'GET /edge-cloud-zones -> POST /appinstances',
        purpose: 'Finds nearest fiber EDGE-AI node & deploys hazard vision container.',
        icon: 'search',
      },
      {
        name: 'Quality on Demand (QoD) v1',
        endpoint: 'POST /sessions -> DELETE on dock',
        purpose: 'Models requesting a supported service profile and releasing the session at dock.',
        icon: 'gauge',
      },
    ],
  },
];

function ApiRowIcon({ kind }: { kind: TierApiItem['icon'] }) {
  const cls = 'w-4 h-4 text-[#0064D2] shrink-0';
  switch (kind) {
    case 'webhook':
      return <Webhook className={cls} aria-hidden="true" />;
    case 'activity':
      return <Activity className={cls} aria-hidden="true" />;
    case 'mappin':
      return <MapPin className={cls} aria-hidden="true" />;
    case 'satellite':
      return <Satellite className={cls} aria-hidden="true" />;
    case 'compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'search':
      return <Search className={cls} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'gauge':
      return <Gauge className={cls} aria-hidden="true" />;
  }
}

export function EscalationArchitectureDiagram() {
  const [focus, setFocus] = useState<FocusMode>('all');

  const isHighlighted = (tier: EscalationTier) => focus === 'all' || focus === tier;

  return (
    <section
      aria-label="High-Level 3-Tier Escalation Ladder Architecture Diagram"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
      data-testid="escalation-architecture-diagram"
    >
      {/* Header & Interactive Tier Focus Controls */}
      <div className="px-6 py-5 lg:px-8 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0064D2]/10 border border-[#0064D2]/20 flex items-center justify-center shrink-0 mt-0.5">
            <Network className="w-6 h-6 text-[#0064D2]" aria-hidden="true" />
          </div>
          <div>
            <div className="text-sm font-mono font-semibold text-[#0064D2] tracking-wide">
              HIGH-LEVEL SYSTEM ARCHITECTURE · COST-GATED 3-TIER ESCALATION LADDER
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1528] mt-1">
              3-Tier Resilience &amp; Network API Escalation Diagram
            </h2>
            <p className="text-base text-slate-600 mt-1.5 max-w-3xl">
              Proposed sequence: cellular first, then satellite when available, then aerial verification when needed and safe. Link parameters and costs are illustrative.
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Highlight Escalation Tier"
          className="flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg"
        >
          {(
            [
              { id: 'all', label: 'All 3 Tiers' },
              { id: 1, label: 'Tier 1: 4G/5G' },
              { id: 2, label: 'Tier 2: NTN' },
              { id: 3, label: 'Tier 3: Drone + Edge' },
            ] as const
          ).map((opt) => (
            <button
              key={String(opt.id)}
              type="button"
              onClick={() => setFocus(opt.id)}
              className={`px-3.5 py-2 rounded-md text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                focus === opt.id
                  ? 'bg-white text-[#0B1528] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1528]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* High-Level SVG Network Topology & Escalation Schematic */}
      <div className="bg-[#0B1528] px-4 py-5 lg:px-8 border-b border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-sm font-mono text-slate-300">
          <span className="flex items-center gap-2">
            <Network className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
            <span>END-TO-END SYSTEM TOPOLOGY · SIGNAL → INSIGHT → DECISION → ACTION</span>
          </span>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
              Terrestrial 4G/5G
            </span>
            <span className="flex items-center gap-1.5">
              <Satellite className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
              Radiating LEO-NTN
            </span>
            <span className="flex items-center gap-1.5">
              <Plane className="w-3.5 h-3.5 text-[#A855F7]" aria-hidden="true" />
              QoD BVLOS Stream
            </span>
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
              Static Dark Fiber
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 1160 336"
          role="img"
          aria-label="High-level 3-Tier Escalation Architecture diagram showing Tier 1 Terrestrial 4G/5G, Tier 2 LEO Satellite NTN failover, and Tier 3 BVLOS Drone streaming to static fiber Edge-AI and Emergency HQ"
          className="w-full h-auto rounded-xl bg-[#071020] border border-slate-800/90"
        >
          <defs>
            <marker
              id="archArrowBlue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
            </marker>
            <marker
              id="archArrowGreen"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#22C55E" />
            </marker>
            <marker
              id="archArrowPurple"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#A855F7" />
            </marker>
            <marker
              id="archArrowAmber"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
            </marker>
          </defs>

          {/* Subtle architectural grid */}
          <g stroke="#1E293B" strokeWidth="0.7" opacity="0.55">
            <line x1="0" y1="86" x2="1160" y2="86" strokeDasharray="4 6" />
            <line x1="0" y1="206" x2="1160" y2="206" strokeDasharray="4 6" />
            <line x1="370" y1="0" x2="370" y2="336" strokeDasharray="4 6" />
            <line x1="760" y1="0" x2="760" y2="336" strokeDasharray="4 6" />
          </g>

          {/* Band labels on far left */}
          <g fontFamily="ui-monospace, SFMono-Regular, monospace" fontSize="10" fontWeight="700">
            <text x="16" y="24" fill="#38BDF8">
              ORBITAL / NTN PLANE (TIER 2)
            </text>
            <text x="16" y="104" fill="#22C55E">
              TERRESTRIAL &amp; FIELD PLANE (TIER 1)
            </text>
            <text x="16" y="226" fill="#C084FC">
              AUTONOMOUS RECON &amp; FIBER MEC PLANE (TIER 3)
            </text>
          </g>

          {/* ================= TIER 2: ORBITAL LEO-NTN NODE ================= */}
          <g opacity={isHighlighted(2) ? 1 : 0.28}>
            {/* Radiating signal arcs on Satellite */}
            <circle cx="525" cy="48" r="24" fill="none" stroke="#38BDF8" strokeWidth="1" opacity="0.4" strokeDasharray="3 3" />
            <circle cx="525" cy="48" r="34" fill="none" stroke="#38BDF8" strokeWidth="0.9" opacity="0.22" strokeDasharray="4 4" />
            <rect
              x="390"
              y="16"
              width="278"
              height="56"
              rx="10"
              fill="#0F172A"
              stroke="#38BDF8"
              strokeWidth="1.6"
            />
            {/* Satellite Vector Icon */}
            <g transform="translate(416, 44)">
              <rect x="-15" y="-15" width="30" height="30" rx="7" fill="#082F49" stroke="#38BDF8" strokeWidth="1" />
              <rect x="-11" y="-3" width="6" height="6" rx="1" fill="#38BDF8" />
              <rect x="5" y="-3" width="6" height="6" rx="1" fill="#38BDF8" />
              <rect x="-4" y="-5" width="8" height="10" rx="1.5" fill="#F59E0B" />
              <path d="M -4 7 Q 0 11 4 7" fill="none" stroke="#7DD3FC" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            <text
              x="442"
              y="39"
              fill="#38BDF8"
              fontFamily="ui-monospace, monospace"
              fontSize="11"
              fontWeight="700"
            >
              LEO-NTN-AU-07 · 3GPP Rel-17
            </text>
            <text x="442" y="57" fill="#CBD5E1" fontFamily="system-ui, sans-serif" fontSize="11">
              Direct-to-Cell Relay (640 ms) · Radiating Beam
            </text>
          </g>

          {/* ================= TIER 1: FIELD SENSORS -> TOWER ================= */}
          <g opacity={isHighlighted(1) ? 1 : 0.28}>
            {/* Field Sensors Box */}
            <rect
              x="20"
              y="118"
              width="218"
              height="68"
              rx="10"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Solar Gateway Sensor Icon */}
            <g transform="translate(46, 152)">
              <rect x="-16" y="-16" width="32" height="32" rx="7" fill="#0F2942" stroke="#38BDF8" strokeWidth="1" />
              <line x1="0" y1="-11" x2="0" y2="10" stroke="#94A3B8" strokeWidth="1.8" />
              <polygon points="-9,-8 3,-12 6,-7 -6,-3" fill="#0284C7" stroke="#BAE6FD" strokeWidth="0.9" />
              <rect x="-6" y="-1" width="12" height="9" rx="2" fill="#E2E8F0" />
              <circle cx="0" cy="3.5" r="2.2" fill="#22C55E" />
            </g>
            <text
              x="70"
              y="140"
              fill="#F8FAFC"
              fontFamily="ui-monospace, monospace"
              fontSize="11.5"
              fontWeight="700"
            >
              SEN-01 · SEN-02 · SEN-03
            </text>
            <text x="70" y="157" fill="#94A3B8" fontFamily="system-ui, sans-serif" fontSize="11">
              Solar Field Gateways
            </text>
            <text x="70" y="173" fill="#38BDF8" fontFamily="ui-monospace, monospace" fontSize="10">
              50m Geofence · Anomaly
            </text>

            {/* Terrestrial Link SEN -> Tower */}
            <line
              x1="238"
              y1="152"
              x2="294"
              y2="152"
              stroke="#22C55E"
              strokeWidth="2.5"
              markerEnd="url(#archArrowGreen)"
            />
            <text
              x="266"
              y="143"
              textAnchor="middle"
              fill="#4ADE80"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
            >
              4G/5G
            </text>

            {/* Telstra Macro / Small Cell Tower */}
            <rect
              x="300"
              y="118"
              width="216"
              height="68"
              rx="10"
              fill="#0F172A"
              stroke="#22C55E"
              strokeWidth="1.6"
            />
            {/* Lattice Cell Tower Vector Icon */}
            <g transform="translate(326, 152)">
              <rect x="-16" y="-16" width="32" height="32" rx="7" fill="#052E16" stroke="#22C55E" strokeWidth="1" />
              <path d="M -7 11 L -2 -9 L 2 -9 L 7 11 Z" fill="none" stroke="#E2E8F0" strokeWidth="1.4" />
              <line x1="-5" y1="3" x2="5" y2="3" stroke="#94A3B8" strokeWidth="1.1" />
              <line x1="-3.5" y1="-3" x2="3.5" y2="-3" stroke="#94A3B8" strokeWidth="1.1" />
              <circle cx="0" cy="-10" r="2.2" fill="#4ADE80" />
              <path d="M -7 -11 Q -11 -7 -7 -3" fill="none" stroke="#4ADE80" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M 7 -11 Q 11 -7 7 -3" fill="none" stroke="#4ADE80" strokeWidth="1.2" strokeLinecap="round" />
            </g>
            <text
              x="350"
              y="140"
              fill="#86EFAC"
              fontFamily="ui-monospace, monospace"
              fontSize="11"
              fontWeight="700"
            >
              TELSTRA 4G/5G TOWER
            </text>
            <text x="350" y="157" fill="#CBD5E1" fontFamily="system-ui, sans-serif" fontSize="11">
              Macro &amp; Small Cell Sector
            </text>
            <text x="350" y="173" fill="#94A3B8" fontFamily="ui-monospace, monospace" fontSize="10">
              Loss of Conn + Availability
            </text>
          </g>

          {/* ================= TIER 1 -> TIER 2 ESCALATION CONNECTORS ================= */}
          <g opacity={isHighlighted(2) ? 1 : 0.25}>
            {/* Sensor direct up to LEO-NTN */}
            <path
              d="M 145 118 C 145 50, 265 44, 384 44"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              markerEnd="url(#archArrowBlue)"
            />
            <rect x="184" y="33" width="152" height="22" rx="5" fill="#071020" stroke="#0284C7" strokeWidth="1" />
            <text
              x="260"
              y="48"
              textAnchor="middle"
              fill="#7DD3FC"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
              fontWeight="700"
            >
              TIER 2 NTN FAILOVER
            </text>

            {/* LEO-NTN down to Cloud Orchestrator */}
            <path
              d="M 668 44 C 775 44, 845 72, 872 112"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              markerEnd="url(#archArrowBlue)"
            />
            <rect x="706" y="33" width="184" height="20" rx="4" fill="#071020" stroke="#0284C7" strokeWidth="0.9" />
            <text
              x="798"
              y="47"
              textAnchor="middle"
              fill="#7DD3FC"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
            >
              Loc Verify + Rel-17 Telemetry
            </text>
          </g>

          {/* Terrestrial normal forward path Tower -> Cloud API */}
          <g opacity={isHighlighted(1) ? 1 : 0.25}>
            <line
              x1="516"
              y1="152"
              x2="762"
              y2="152"
              stroke="#22C55E"
              strokeWidth="2"
              strokeDasharray="5 4"
              markerEnd="url(#archArrowGreen)"
            />
            <text
              x="639"
              y="142"
              textAnchor="middle"
              fill="#86EFAC"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
            >
              Normal Path · Outage Triggers Tier 2
            </text>
          </g>

          {/* ================= TELSTRA / CAMARA API GATE & HQ ================= */}
          <rect
            x="770"
            y="114"
            width="370"
            height="76"
            rx="10"
            fill="#10203D"
            stroke="#0064D2"
            strokeWidth="1.75"
          />
          {/* Orchestrator Command Hub Icon */}
          <g transform="translate(798, 152)">
            <rect x="-17" y="-17" width="34" height="34" rx="8" fill="#0B1528" stroke="#60A5FA" strokeWidth="1.2" />
            <path
              d="M 0 -10 L 8 -6 V 1 C 8 6.5 4.5 10 0 11.5 C -4.5 10 -8 6.5 -8 1 V -6 Z"
              fill="#1D4ED8"
              stroke="#93C5FD"
              strokeWidth="1.2"
            />
            <polyline points="-3.5,1 -1,3.5 4,-2" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text
            x="824"
            y="136"
            fill="#60A5FA"
            fontFamily="ui-monospace, monospace"
            fontSize="11.5"
            fontWeight="700"
          >
            ECOSYNC-NTN ORCHESTRATOR &amp; HQ
          </text>
          <text x="824" y="155" fill="#F8FAFC" fontFamily="system-ui, sans-serif" fontSize="11.5">
            8-API Cost Gatekeeper · Human Sign-Off
          </text>
          <text x="824" y="173" fill="#93C5FD" fontFamily="ui-monospace, monospace" fontSize="10">
            CFA / RFS / SES / Telstra NOC · 38 KB Proof
          </text>

          {/* ================= TIER 3: DRONE + FIBER EDGE-AI ================= */}
          <g opacity={isHighlighted(3) ? 1 : 0.28}>
            {/* Escalation Trigger from Sensor/NTN Occlusion to Drone Box */}
            <path
              d="M 122 186 L 122 278 L 214 278"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.2"
              strokeDasharray="5 4"
              markerEnd="url(#archArrowAmber)"
            />
            <rect x="32" y="242" width="176" height="22" rx="5" fill="#071020" stroke="#D97706" strokeWidth="1" />
            <text
              x="120"
              y="257"
              textAnchor="middle"
              fill="#FCD34D"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
              fontWeight="700"
            >
              NTN OCCLUDED / VERIFY
            </text>

            {/* UAV Drone-in-a-Box */}
            <rect
              x="222"
              y="244"
              width="268"
              height="68"
              rx="10"
              fill="#0F172A"
              stroke="#F59E0B"
              strokeWidth="1.6"
            />
            {/* BVLOS Quadcopter Drone Icon */}
            <g transform="translate(248, 278)">
              <rect x="-16" y="-16" width="32" height="32" rx="7" fill="#2A1805" stroke="#F59E0B" strokeWidth="1" />
              <line x1="-8" y1="-8" x2="8" y2="8" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="8" y1="-8" x2="-8" y2="8" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="-8" cy="-8" r="3.5" fill="none" stroke="#FCD34D" strokeWidth="1.1" />
              <circle cx="8" cy="-8" r="3.5" fill="none" stroke="#4ADE80" strokeWidth="1.1" />
              <circle cx="-8" cy="8" r="3.5" fill="none" stroke="#FCD34D" strokeWidth="1.1" />
              <circle cx="8" cy="8" r="3.5" fill="none" stroke="#4ADE80" strokeWidth="1.1" />
              <rect x="-3.5" y="-4" width="7" height="8" rx="2" fill="#F59E0B" />
            </g>
            <text
              x="272"
              y="266"
              fill="#FBBF24"
              fontFamily="ui-monospace, monospace"
              fontSize="11.5"
              fontWeight="700"
            >
              DRONE-IN-A-BOX · BVLOS (120 m)
            </text>
            <text x="272" y="284" fill="#E2E8F0" fontFamily="system-ui, sans-serif" fontSize="11">
              Example QoD profile · Optical + Thermal
            </text>
            <text x="272" y="300" fill="#94A3B8" fontFamily="ui-monospace, monospace" fontSize="10">
              Loc Retrieval -&gt; Launch -&gt; Dock
            </text>

            {/* Satellite C2 vertical link between LEO-NTN and UAV */}
            <path
              d="M 455 72 L 455 114 M 455 188 L 455 238"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.6"
              strokeDasharray="3 4"
              markerEnd="url(#archArrowBlue)"
            />
            <rect x="405" y="208" width="100" height="20" rx="4" fill="#071020" stroke="#0284C7" strokeWidth="0.8" />
            <text
              x="455"
              y="222"
              textAnchor="middle"
              fill="#7DD3FC"
              fontFamily="ui-monospace, monospace"
              fontSize="9.5"
            >
              NTN QoD C2
            </text>

            {/* UAV -> Edge-AI QoD Uplink */}
            <line
              x1="490"
              y1="278"
              x2="642"
              y2="278"
              stroke="#A855F7"
              strokeWidth="2.5"
              markerEnd="url(#archArrowPurple)"
            />
            <text
              x="566"
              y="268"
              textAnchor="middle"
              fill="#D8B4FE"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
              fontWeight="700"
            >
              6.5 Mbps QoD Slice
            </text>
            <text
              x="566"
              y="295"
              textAnchor="middle"
              fill="#94A3B8"
              fontFamily="ui-monospace, monospace"
              fontSize="9.5"
            >
              (Breaks on Step 04 Return)
            </text>

            {/* Static Dark-Fiber Edge-AI MEC Node */}
            <rect
              x="650"
              y="244"
              width="284"
              height="68"
              rx="10"
              fill="#0F172A"
              stroke="#A855F7"
              strokeWidth="1.75"
            />
            {/* Edge-AI Fiber Server Rack Icon */}
            <g transform="translate(676, 278)">
              <rect x="-16" y="-16" width="32" height="32" rx="7" fill="#1E1038" stroke="#A855F7" strokeWidth="1" />
              <rect x="-9" y="-10" width="18" height="20" rx="2" fill="#0B1528" stroke="#C4B5FD" strokeWidth="1.2" />
              <line x1="-6" y1="-4" x2="6" y2="-4" stroke="#7C3AED" strokeWidth="1.8" />
              <line x1="-6" y1="1" x2="6" y2="1" stroke="#7C3AED" strokeWidth="1.8" />
              <line x1="-6" y1="6" x2="6" y2="6" stroke="#7C3AED" strokeWidth="1.8" />
              <circle cx="-4" cy="-4" r="1.3" fill="#22C55E" />
              <circle cx="-4" cy="1" r="1.3" fill="#38BDF8" />
              <circle cx="-4" cy="6" r="1.3" fill="#A855F7" />
            </g>
            <text
              x="700"
              y="266"
              fill="#C084FC"
              fontFamily="ui-monospace, monospace"
              fontSize="11.5"
              fontWeight="700"
            >
              EDGE-AI MEC · STATIC FIBER
            </text>
            <text x="700" y="284" fill="#E2E8F0" fontFamily="system-ui, sans-serif" fontSize="11">
              Vision AI Engine (Non-Radiating)
            </text>
            <text x="700" y="300" fill="#94A3B8" fontFamily="ui-monospace, monospace" fontSize="10">
              Edge Discovery + App -&gt; 38 KB
            </text>

            {/* Static Fiber Trunk Edge-AI -> Orchestrator HQ */}
            <path
              d="M 934 278 L 1030 278 L 1030 196"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3"
              markerEnd="url(#archArrowBlue)"
            />
            <text
              x="1040"
              y="248"
              fill="#CBD5E1"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
              fontWeight="700"
            >
              DARK FIBER
            </text>
            <text
              x="1040"
              y="263"
              fill="#94A3B8"
              fontFamily="ui-monospace, monospace"
              fontSize="9.5"
            >
              DELETE QoD + App
            </text>
            <text
              x="1040"
              y="276"
              fill="#94A3B8"
              fontFamily="ui-monospace, monospace"
              fontSize="9.5"
            >
              on UAV Dock
            </text>
          </g>
        </svg>
      </div>

      {/* 3-Tier Connected Escalation Ladder & Gate Logic Cards */}
      <div className="p-6 lg:p-8 bg-slate-50/70">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {TIER_SPECS.map((item, idx) => {
            const highlighted = isHighlighted(item.tier);
            const Icon =
              item.tier === 1 ? Radio : item.tier === 2 ? Satellite : Plane;

            const accentColor =
              item.tier === 1
                ? 'text-[#16A34A]'
                : item.tier === 2
                  ? 'text-[#0064D2]'
                  : 'text-[#6D28D9]';

            return (
              <div
                key={item.tier}
                className={`relative bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between transition-opacity ${
                  highlighted ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <div>
                  {/* Card Top Row */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`text-xs font-mono font-bold ${accentColor}`}>
                        {item.code} · {item.stage}
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-[#0B1528] tabular-nums whitespace-nowrap shrink-0">
                        {item.unitCost}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                        <Icon className={`w-5 h-5 ${accentColor}`} aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0B1528] leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  {/* Transport & Trigger */}
                  <div className="mt-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm space-y-1">
                    <div className="font-mono text-slate-500">
                      TRANSPORT:{' '}
                      <span className="text-[#0B1528] font-semibold">{item.transport}</span>
                    </div>
                    <div className="text-slate-600 leading-snug">{item.triggerLabel}</div>
                  </div>

                  {/* Ordered APIs Used in This Tier */}
                  <div className="mt-4 space-y-2.5">
                    <div className="text-xs font-mono font-semibold text-slate-500">
                      TELSTRA &amp; CAMARA API SEQUENCE
                    </div>
                    {item.apis.map((api, apiIdx) => (
                      <div
                        key={api.name}
                        className={`p-3 rounded-lg border border-slate-200/90 hover:border-[#0064D2]/35 transition-colors flex items-start gap-2.5 ${
                          apiIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/90'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-md bg-[#0064D2]/10 flex items-center justify-center shrink-0 mt-0.5">
                          <ApiRowIcon kind={api.icon} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="text-sm font-bold text-[#0B1528]">{api.name}</div>
                            <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums shrink-0">
                              0{apiIdx + 1}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-[#0064D2] mt-0.5 break-words">
                            {api.endpoint}
                          </div>
                          <p className="text-sm text-slate-600 mt-1 leading-snug">{api.purpose}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gate Stop vs Escalate Footer */}
                <div className="mt-4 pt-3.5 border-t border-slate-200 space-y-2 text-sm">
                  <div className="flex items-start gap-2 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item.stopCondition}</span>
                  </div>
                  <div className="flex items-start gap-2 text-slate-700 font-medium">
                    {idx < 2 ? (
                      <ArrowRight className="w-4 h-4 text-[#0064D2] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>{item.escalateCondition}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Architectural Invariant Callout */}
        <div className="mt-5 px-5 py-3.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 text-sm text-slate-600">
          <Cpu className="w-4 h-4 text-[#6D28D9] shrink-0" aria-hidden="true" />
          <span className="font-medium text-[#0B1528]">
            <strong>Architectural Invariant:</strong> Ground Edge-AI MEC nodes run on static dark fiber (zero RF radiation), while LEO-NTN radiates orbital failover and BVLOS C2 above ground obstructions.
          </span>
        </div>
      </div>
    </section>
  );
}
