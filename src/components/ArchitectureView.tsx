import { useState } from 'react';
import { Activity, ArrowRight, Cpu, Plane, Webhook } from 'lucide-react';
import { ECOSYNC_MEDIA } from '../assets/media';
import {
  IMPLEMENTATION_ROADMAP,
  IMPACT_METRICS,
  TELSTRA_API_CATALOG,
  TRIAGE_COST_MODEL,
  type ApiSpecItem,
} from '../data/hackathonData';
import { EscalationArchitectureDiagram } from './EscalationArchitectureDiagram';

interface ArchitectureViewProps {
  onOpenCommandDemo: () => void;
}

type StageFilter = 'ALL' | ApiSpecItem['stage'];

const STAGE_STYLE_MAP: Record<
  ApiSpecItem['stage'],
  { text: string; topBar: string; border: string }
> = {
  SIGNAL: {
    text: 'text-[#0369A1]',
    topBar: 'bg-[#0284C7]',
    border: 'border-sky-200/80',
  },
  INSIGHT: {
    text: 'text-[#15803D]',
    topBar: 'bg-[#16A34A]',
    border: 'border-emerald-200/80',
  },
  DECISION: {
    text: 'text-[#B45309]',
    topBar: 'bg-[#D97706]',
    border: 'border-amber-200/80',
  },
  ACTION: {
    text: 'text-[#6D28D9]',
    topBar: 'bg-[#6D28D9]',
    border: 'border-violet-200/80',
  },
};

const METHOD_TEXT_COLOR: Record<ApiSpecItem['method'], string> = {
  GET: 'text-[#15803D]',
  POST: 'text-[#0064D2]',
  DELETE: 'text-[#B91C1C]',
  WEBHOOK: 'text-[#6D28D9]',
};

const PIPELINE_STEPS = [
  {
    number: '01',
    stage: 'Signal' as const,
    stageKey: 'SIGNAL' as const,
    icon: Webhook,
    title: 'Anomaly Surge & Terrestrial Link Drop',
    detail:
      'A solar catchment gateway detects an exponential spike in smoke particulates or river height while fire or flooding severes the local Telstra macro cell tower.',
    apis: 'IoT Loss of Connectivity API',
    image: ECOSYNC_MEDIA.cellTowerOutage,
    imageAlt: 'Regional Australian telecommunications lattice tower during emergency weather blackout',
  },
  {
    number: '02',
    stage: 'Insight' as const,
    stageKey: 'INSIGHT' as const,
    icon: Activity,
    title: 'Outage Diagnosis & Geofence Integrity',
    detail:
      'Network Availability can correlate the drop with a regional outage. A sufficiently recent location estimate helps assess whether the sensor may have moved.',
    apis: 'Network Availability · Beta Location Verification',
    image: ECOSYNC_MEDIA.outbackGeofenceSurvey,
    imageAlt: 'Outback Australian catchment terrain and corridor used for network-layer geofence validation',
  },
  {
    number: '03',
    stage: 'Decision' as const,
    stageKey: 'DECISION' as const,
    icon: Cpu,
    title: 'Three-Tier Agentic Escalation',
    detail:
      'Try satellite fallback for priority messages. If the ground link is blocked or visual evidence is needed, ask for aerial verification subject to flight constraints.',
    apis: 'Satellite / NTN API · Simple Edge Discovery',
    image: ECOSYNC_MEDIA.edgeAiMecHub,
    imageAlt: 'Fiber-connected regional Telstra Edge-AI MEC node processing autonomous escalation policies',
  },
  {
    number: '04',
    stage: 'Action' as const,
    stageKey: 'ACTION' as const,
    icon: Plane,
    title: 'BVLOS Drone Dispatch & Visual Proof',
    detail:
      'Model the use of a location estimate, edge compute, and a Quality on Demand (QoD) session to get visual evidence for an officer to review.',
    apis: 'Location Retrieval · Edge Discovery · Edge App Mgmt · QoD',
    image: ECOSYNC_MEDIA.dispatchCommandRoom,
    imageAlt: 'Emergency operations dispatch room reviewing confirmed BVLOS drone optical and thermal proof',
  },
];

export function ArchitectureView({ onOpenCommandDemo }: ArchitectureViewProps) {
  const [stageFilter, setStageFilter] = useState<StageFilter>('ALL');

  const filteredApis =
    stageFilter === 'ALL'
      ? TELSTRA_API_CATALOG
      : TELSTRA_API_CATALOG.filter((api) => api.stage === stageFilter);

  return (
    <div className="space-y-10 pb-12">
      {/* Telstra Enterprise Hero Banner with Visual Split */}
      <section className="bg-[#0B1528] text-white rounded-2xl overflow-hidden border border-slate-800 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="text-sm font-mono text-[#00A9E0] tracking-wide mb-3">
              TELSTRA IOT FEST 2026 · PUBLIC SAFETY RESILIENCE SOLUTION
            </div>
            <h1
              className="font-display text-3xl lg:text-5xl font-bold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              EcoSync-NTN: Resilient Emergency Connectivity &amp; Verification
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
              Proposed architecture: use terrestrial network signals to diagnose an outage, try satellite fallback where available, and request aerial verification when needed. The demo simulates these integrations and outcomes.
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={onOpenCommandDemo}
                className="px-6 py-3.5 rounded-lg bg-[#0064D2] hover:bg-[#0050AA] text-white text-base font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Open Use Case Demo</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-10 pt-8 border-t border-slate-800">
            {IMPACT_METRICS.map((metric) => (
              <div key={metric.label}>
                <div className="font-display text-3xl font-bold text-white tabular-nums">
                  {metric.value}
                </div>
                <div className="text-sm font-semibold text-[#00A9E0] mt-1">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[300px] bg-slate-900">
          <img
            src={ECOSYNC_MEDIA.heroShowcase}
            alt="Autonomous quadcopter drone overlooking Australian bushfire valley with orbital sky"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0B1528] via-[#0B1528]/35 to-transparent" />
        </div>
      </section>

      {/* High-Level 3-Tier Escalation Ladder Architecture Diagram */}
      <EscalationArchitectureDiagram />

      {/* Signal -> Insight -> Decision -> Action Visual Architecture */}
      <section className="bg-slate-50/75 border border-slate-200 rounded-2xl p-6 lg:p-8">
        <div className="max-w-3xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1528]">
            End-to-End Orchestration Flow
          </h2>
          <p className="text-base sm:text-lg text-slate-600 mt-2 leading-relaxed">
            Escalate from a network signal to an operator decision only as far as the evidence requires.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PIPELINE_STEPS.map((step, idx) => {
            const StepIcon = step.icon;
            const style = STAGE_STYLE_MAP[step.stageKey];
            const surfaceClass = idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]';

            return (
              <div
                key={step.number}
                className={`rounded-xl ${surfaceClass} border border-slate-200 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300`}
              >
                <div>
                  <div className={`h-1 w-full ${style.topBar}`} aria-hidden="true" />
                  <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-mono font-bold ${style.text} tabular-nums`}>
                        {step.number} · {step.stage}
                      </span>
                      <StepIcon className={`w-4 h-4 ${style.text} shrink-0`} aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0B1528] mt-1.5">
                      {step.title}
                    </h3>
                    <p className="text-base text-slate-600 mt-2 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-200 bg-white/90 text-sm font-mono text-slate-600">
                  {step.apis}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Network APIs & Ecosystem Stack Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1528]">
              Telstra Network APIs &amp; Ecosystem Stack
            </h2>
            <p className="text-base text-slate-600 mt-1">
              Eight capabilities modeled in the prototype. Endpoints and payloads are illustrative; availability and production profiles must be validated with providers.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter APIs by Orchestration Stage"
            className="flex flex-wrap items-center p-1 bg-slate-100 border border-slate-200 rounded-lg gap-1"
          >
            {(
              [
                { id: 'ALL', label: `All (${TELSTRA_API_CATALOG.length})` },
                { id: 'SIGNAL', label: 'Signal' },
                { id: 'INSIGHT', label: 'Insight' },
                { id: 'DECISION', label: 'Decision' },
                { id: 'ACTION', label: 'Action' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStageFilter(opt.id)}
                className={`px-3 py-1.5 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  stageFilter === opt.id
                    ? 'bg-white text-[#0B1528] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1528]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" data-testid="solution-api-table">
            <thead>
              <tr className="bg-slate-100/80 border-b border-slate-200 text-sm font-semibold text-slate-700">
                <th className="py-3.5 pl-6 pr-3 w-14 font-mono">#</th>
                <th className="py-3.5 px-4">API / Network Capability</th>
                <th className="py-3.5 px-4">Standard &amp; Endpoint</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 pl-4 pr-6">Role in EcoSync-NTN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-base">
              {filteredApis.map((api, idx) => {
                const stageStyle = STAGE_STYLE_MAP[api.stage];
                const methodColor = METHOD_TEXT_COLOR[api.method];
                const rowTone =
                  idx % 2 === 0
                    ? 'bg-white hover:bg-sky-50/55'
                    : 'bg-slate-50/85 hover:bg-sky-50/75';

                return (
                  <tr key={api.id} className={`${rowTone} transition-colors`}>
                    <td className="py-4 pl-6 pr-3 align-top font-mono text-sm font-semibold text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-4 px-4 align-top font-semibold text-[#0B1528] whitespace-nowrap">
                      {api.name}
                    </td>
                    <td className="py-4 px-4 align-top text-sm font-mono text-slate-600 min-w-[280px]">
                      <div className="font-semibold text-[#0B1528]">{api.specStandard}</div>
                      <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                        <span className={`font-bold ${methodColor}`}>{api.method}</span>
                        <span className="text-slate-600 break-words">{api.endpoint}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 align-top text-sm font-mono font-bold whitespace-nowrap">
                      <span className={stageStyle.text}>{api.stage}</span>
                    </td>
                    <td className="py-4 pl-4 pr-6 align-top text-base text-slate-600 leading-relaxed">
                      {api.role}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Cost-Gated Triage Economics & Production Roadmap */}
      <section className="bg-slate-50/75 border border-slate-200 rounded-2xl p-6 lg:p-8 space-y-6">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1528]">
            Operational Economics &amp; Production Roadmap
          </h2>
          <p className="text-base sm:text-lg text-slate-600 mt-2 leading-relaxed">
            Illustrative cost assumptions and proposed milestones for taking the gated solution from sandbox validation to regional deployment.
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Estimates are modeled, not validated API pricing; roadmap phases are proposed, not implemented commitments.
          </p>
        </div>

        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 sm:px-6 py-5 border-b border-slate-200">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1528]">
              Gated Triage &amp; Unit-Cost Economics
            </h3>
            <p className="text-base text-slate-600 mt-1">
              Proposed cost gates, not runtime pricing. We only count a truck-roll saving when a dispatch is avoided.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-base" data-testid="solution-triage-cost-table">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Scenario</th>
                  <th className="py-3.5 px-4">API Gate Sequence</th>
                  <th className="py-3.5 px-4 text-right">Triage Cost</th>
                  <th className="py-3.5 px-4 text-right">Avoided Dispatch Cost</th>
                  <th className="py-3.5 px-5 text-right">Net Before Overhead</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TRIAGE_COST_MODEL.map((row) => (
                  <tr key={row.eventScenario} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-semibold text-[#0B1528] min-w-[220px]">
                      {row.eventScenario}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-slate-600 min-w-[320px]">
                      {row.apiGateSequence}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-sm text-slate-700 tabular-nums whitespace-nowrap">
                      {row.estimatedApiCost}
                    </td>
                    <td className="py-3.5 px-4 text-right text-sm text-slate-600 whitespace-nowrap">
                      {row.valueSaved}
                    </td>
                    <td
                      className={`py-3.5 px-5 text-right font-mono font-bold text-sm tabular-nums whitespace-nowrap ${
                        row.netOutcome.startsWith('+') ? 'text-[#15803D]' : 'text-slate-600'
                      }`}
                    >
                      {row.netOutcome}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1528] mb-4">
            12-Month Rollout &amp; Production Migration Path
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {IMPLEMENTATION_ROADMAP.map((item) => (
              <div
                key={item.phase}
                className="p-5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="text-sm font-mono font-semibold text-[#0064D2]">
                  {item.duration}
                </div>
                <div className="text-base font-bold text-[#0B1528] mt-1">{item.phase}</div>
                <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                  {item.milestone}
                </p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
