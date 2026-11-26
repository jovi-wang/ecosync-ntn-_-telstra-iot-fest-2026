import { useEffect, useState } from 'react';
import { CloudLightning, Flame, Waves } from 'lucide-react';
import {
  advanceDroneFlight,
  createInitialSimulationState,
  resolveDroneVerification,
  startDroneReturn,
  switchHazardType,
  triggerCanopyBlockageAndDrone,
  triggerSpikeAndTowerOutage,
} from './engine/ecosyncEngine';
import type { AppTab, HazardType, SimulationState } from './types/ecosync';
import { TopBar } from './components/TopBar';
import { ApiLogPanel } from './components/ApiLogPanel';
import { CatchmentMap } from './components/CatchmentMap';
import { EscalationTracker } from './components/EscalationTracker';
import { ThermalProofPanel } from './components/ThermalProofPanel';
import { ArchitectureView } from './components/ArchitectureView';
import { PitchBriefView } from './components/PitchBriefView';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('command');
  const [pitchSlideIdx, setPitchSlideIdx] = useState(0);
  const [simState, setSimState] = useState<SimulationState>(() =>
    createInitialSimulationState('bushfire')
  );
  const [isThermalOpen, setIsThermalOpen] = useState(false);
  const isProofReady = simState.tier === 3 && simState.drone.phase === 'ON_STATION';
  const shouldAutoOpenProof =
    activeTab === 'command' && isProofReady && simState.verificationOutcome === 'PENDING_REVIEW';

  // Advance the simulated outbound and return flights.
  useEffect(() => {
    const isFlying =
      simState.tier === 3 &&
      (simState.drone.phase === 'LAUNCHING' ||
        simState.drone.phase === 'EN_ROUTE' ||
        simState.drone.phase === 'RETURNING');

    if (!isFlying) {
      return;
    }

    const timer = window.setInterval(() => {
      setSimState((prev) => {
        const stepDelta = prev.drone.phase === 'RETURNING' ? 0.06 : 0.055;
        return advanceDroneFlight(prev, stepDelta);
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [simState.tier, simState.drone.phase]);

  useEffect(() => {
    if (!shouldAutoOpenProof) return;
    const timer = window.setTimeout(() => setIsThermalOpen(true), 250);
    return () => window.clearTimeout(timer);
  }, [shouldAutoOpenProof]);

  const handleSelectTab = (tab: AppTab) => {
    if (tab === activeTab) return;
    setIsThermalOpen(false);
    setActiveTab(tab);
    window.scrollTo(0, 0);
  };

  const handleReset = () => {
    setIsThermalOpen(false);
    setSimState((prev) => createInitialSimulationState(prev.hazardType));
  };

  const handleHazardChange = (hazard: HazardType) => {
    if (hazard === simState.hazardType) {
      return;
    }
    setIsThermalOpen(false);
    setSimState((prev) => switchHazardType(prev, hazard));
  };

  const handleTriggerOutage = () => {
    setSimState((prev) => triggerSpikeAndTowerOutage(prev));
  };

  const handleTriggerCanopyBlockage = () => {
    setSimState((prev) => triggerCanopyBlockageAndDrone(prev));
  };

  const handleOpenThermalModal = () => {
    if (isProofReady) setIsThermalOpen(true);
  };

  const handleConfirmHazard = () => {
    setSimState((prev) => {
      const resolved = resolveDroneVerification(prev, 'CONFIRMED_HAZARD');
      return isThermalOpen ? resolved : startDroneReturn(resolved);
    });
  };

  const handleDismissFalseAlarm = () => {
    setSimState((prev) => {
      const resolved = resolveDroneVerification(prev, 'FALSE_ALARM');
      return isThermalOpen ? resolved : startDroneReturn(resolved);
    });
  };

  const handleCloseThermalModal = () => {
    setIsThermalOpen(false);
    setSimState((prev) => startDroneReturn(prev));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0B1528]">
      <TopBar activeTab={activeTab} onSelectTab={handleSelectTab} wide />

      <main className="flex-1 w-full mx-auto pb-12 max-w-[1860px] px-2 sm:px-4 pt-4">
        {activeTab === 'command' && (
          <div className="space-y-4">
            {/* Clean Regional Command Header Strip */}
            <section
              aria-label="Emergency Mesh Context"
              className="bg-[#0B1528] text-white rounded-2xl px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 border border-slate-800"
            >
              <div className="min-w-0">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Interactive simulation · Mock APIs and imagery
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  EcoSync-NTN: Resilient Emergency Connectivity &amp; Verification
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Hazard Scenario Selector"
                  className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-700 rounded-xl"
                >
                  <button
                    type="button"
                    onClick={() => handleHazardChange('bushfire')}
                    className={`px-4 py-2.5 rounded-lg text-base font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                      simState.hazardType === 'bushfire'
                        ? 'bg-[#D92D20] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Flame className="w-4 h-4" aria-hidden="true" />
                    <span>Bushfire</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHazardChange('flood')}
                    className={`px-4 py-2.5 rounded-lg text-base font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                      simState.hazardType === 'flood'
                        ? 'bg-[#0064D2] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Waves className="w-4 h-4" aria-hidden="true" />
                    <span>Flood</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHazardChange('cyclone')}
                    className={`px-4 py-2.5 rounded-lg text-base font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                      simState.hazardType === 'cyclone'
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <CloudLightning className="w-4 h-4" aria-hidden="true" />
                    <span>Cyclone</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Full-Width Horizontal Interactive GIS Map Showcase */}
            <CatchmentMap
              state={simState}
              onTriggerOutage={handleTriggerOutage}
              onTriggerCanopyBlockage={handleTriggerCanopyBlockage}
              onOpenThermalModal={handleOpenThermalModal}
              onReset={handleReset}
            />

            {/* 2-Column Telemetry/API Logs + Escalation/Agentic Flow */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <ApiLogPanel
                  hazardType={simState.hazardType}
                  sensors={simState.sensors}
                  logs={simState.logs}
                />
              </div>

              <div className="lg:col-span-5">
                <EscalationTracker
                  state={simState}
                  onOpenThermalModal={handleOpenThermalModal}
                  onConfirmHazard={handleConfirmHazard}
                  onDismissFalseAlarm={handleDismissFalseAlarm}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView onOpenCommandDemo={() => handleSelectTab('command')} />
        )}

        {activeTab === 'pitch' && (
          <PitchBriefView activeSlideIdx={pitchSlideIdx} onSlideChange={setPitchSlideIdx} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1860px] px-4 sm:px-5 mx-auto py-4 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
          <span>EcoSync-NTN · Telstra IoT Fest 2026 Submission Prototype</span>
          <span>Models Telstra Network APIs, Satellite NTN, Edge AI &amp; Drone Verification</span>
        </div>
      </footer>

      <ThermalProofPanel
        isOpen={isThermalOpen}
        state={simState}
        onClose={handleCloseThermalModal}
        onConfirmHazard={handleConfirmHazard}
        onDismissFalseAlarm={handleDismissFalseAlarm}
      />
    </div>
  );
}
