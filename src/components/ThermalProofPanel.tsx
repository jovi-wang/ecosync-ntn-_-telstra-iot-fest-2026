import { useEffect, useRef } from 'react';
import { X, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ECOSYNC_MEDIA } from '../assets/media';
import type { SimulationState } from '../types/ecosync';

interface ThermalProofPanelProps {
  isOpen: boolean;
  state: SimulationState;
  onClose: () => void;
  onConfirmHazard: () => void;
  onDismissFalseAlarm: () => void;
}

export function ThermalProofPanel({
  isOpen,
  state,
  onClose,
  onConfirmHazard,
  onDismissFalseAlarm,
}: ThermalProofPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isFire = state.hazardType === 'bushfire';
  const isFlood = state.hazardType === 'flood';
  const isCyclone = state.hazardType === 'cyclone';
  const targetSensor = state.sensors.find((s) => s.id === state.targetSensorId)!;

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.04;
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#070E1A';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        const yBase = 36 + i * 42;
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= w; x += 24) {
          ctx.lineTo(x, yBase + Math.sin(x * 0.015 + i) * 14);
        }
        ctx.stroke();
      }

      if (isFire) {
        const cx = w * 0.56 + Math.sin(tick * 0.8) * 3;
        const cy = h * 0.52 + Math.cos(tick * 0.6) * 2;
        const pulse = 1 + Math.sin(tick * 2) * 0.05;

        const outer = ctx.createRadialGradient(cx, cy, 8, cx, cy, 114 * pulse);
        outer.addColorStop(0, 'rgba(254, 249, 195, 0.96)');
        outer.addColorStop(0.22, 'rgba(251, 146, 60, 0.92)');
        outer.addColorStop(0.5, 'rgba(220, 38, 38, 0.72)');
        outer.addColorStop(0.78, 'rgba(124, 45, 18, 0.35)');
        outer.addColorStop(1, 'rgba(7, 14, 26, 0)');

        ctx.fillStyle = outer;
        ctx.beginPath();
        ctx.arc(cx, cy, 116 * pulse, 0, Math.PI * 2);
        ctx.fill();

        const sx = w * 0.34;
        const sy = h * 0.64;
        const sec = ctx.createRadialGradient(sx, sy, 4, sx, sy, 48);
        sec.addColorStop(0, 'rgba(253, 186, 116, 0.85)');
        sec.addColorStop(0.55, 'rgba(185, 28, 28, 0.45)');
        sec.addColorStop(1, 'rgba(7, 14, 26, 0)');
        ctx.fillStyle = sec;
        ctx.beginPath();
        ctx.arc(sx, sy, 48, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 88, cy - 72, 176, 144);

        const fireLabel = 'EDGE-AI: ACTIVE FLAME 96.4%';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        const fireLabelWidth = Math.ceil(ctx.measureText(fireLabel).width) + 12;
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cx - 88, cy - 92, fireLabelWidth, 20);
        ctx.fillStyle = '#0B1528';
        ctx.fillText(fireLabel, cx - 82, cy - 78);
      } else if (isFlood) {
        const grad = ctx.createLinearGradient(0, h * 0.3, w, h * 0.8);
        grad.addColorStop(0, 'rgba(14, 165, 233, 0.15)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.62)');
        grad.addColorStop(1, 'rgba(2, 132, 199, 0.25)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.62);
        for (let x = 0; x <= w; x += 18) {
          ctx.lineTo(x, h * 0.56 + Math.sin(x * 0.02 + tick) * 10);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.38, h * 0.38, 130, 110);
        const floodLabel = 'EDGE-AI: BANK OVERFLOW 94.8%';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        const floodLabelWidth = Math.ceil(ctx.measureText(floodLabel).width) + 12;
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(w * 0.38, h * 0.38 - 20, floodLabelWidth, 20);
        ctx.fillStyle = '#0B1528';
        ctx.fillText(floodLabel, w * 0.38 + 6, h * 0.38 - 6);
      } else {
        // Cyclone Infra-Damage Thermal + Structural Mast Detection
        const cx = w * 0.54;
        const cy = h * 0.52;
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy + 95);
        ctx.lineTo(cx - 8, cy - 60);
        ctx.lineTo(cx + 8, cy - 60);
        ctx.lineTo(cx + 24, cy + 95);
        ctx.stroke();

        // Sheared feeder cable thermal signature
        const pulse = 1 + Math.sin(tick * 2.2) * 0.06;
        const hotspot = ctx.createRadialGradient(cx + 18, cy - 18, 4, cx + 18, cy - 18, 48 * pulse);
        hotspot.addColorStop(0, 'rgba(248, 113, 113, 0.95)');
        hotspot.addColorStop(0.55, 'rgba(167, 139, 250, 0.55)');
        hotspot.addColorStop(1, 'rgba(7, 14, 26, 0)');
        ctx.fillStyle = hotspot;
        ctx.beginPath();
        ctx.arc(cx + 18, cy - 18, 48 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#A78BFA';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 65, cy - 72, 150, 136);

        const cycloneLabel = 'EDGE-AI: FEEDER DMG 95.7%';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        const labelW = Math.ceil(ctx.measureText(cycloneLabel).width) + 12;
        ctx.fillStyle = '#A78BFA';
        ctx.fillRect(cx - 65, cy - 92, labelW, 20);
        ctx.fillStyle = '#0B1528';
        ctx.fillText(cycloneLabel, cx - 59, cy - 78);
      }

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 18, h / 2);
      ctx.lineTo(w / 2 + 18, h / 2);
      ctx.moveTo(w / 2, h / 2 - 18);
      ctx.lineTo(w / 2, h / 2 + 18);
      ctx.stroke();

      animId = window.setTimeout(render, 85);
    };

    render();
    return () => window.clearTimeout(animId);
  }, [isOpen, isFire, isFlood, isCyclone]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="thermal-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#0B1528]/80 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0B1528] text-white flex items-center justify-between gap-4">
          <div>
            <h2 id="thermal-dialog-title" className="font-display text-lg font-bold">
              {state.drone.id} · Dual Optical & Edge-AI {isCyclone ? 'Infrastructure Audit' : 'Thermal Verification'}
            </h2>
            <p className="text-sm text-slate-300 font-mono tabular-nums mt-0.5">
              Simulated proof · Target {targetSensor.id} ({targetSensor.position.lat.toFixed(4)},{' '}
              {targetSensor.position.lng.toFixed(4)}) · Example link: LEO-NTN + QoD
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close thermal proof modal"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dual Optical Photo + Live FLIR Thermal Canvas */}
        <div className="grid grid-cols-1 md:grid-cols-2 bg-[#070E1A] divide-y md:divide-y-0 md:divide-x divide-slate-800">
          <div className="relative aspect-[16/10] bg-[#0B1528] overflow-hidden">
            <img
              src={
                isFire
                  ? ECOSYNC_MEDIA.aerialBushfire
                  : isFlood
                    ? ECOSYNC_MEDIA.flashFlood
                    : ECOSYNC_MEDIA.cycloneInfra
              }
              alt={
                isFire
                  ? 'Aerial optical drone view showing active bushfire smoke through eucalyptus canopy'
                  : isFlood
                    ? 'Aerial optical drone view showing flood water overflowing riverbank'
                    : 'Aerial optical drone view inspecting rooftop cell tower and electrical substation during coastal cyclone power blackout'
              }
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 text-xs font-mono text-white">
              OPTICAL PAYLOAD ·{' '}
              {isFire
                ? 'ACTIVE SMOKE & FLAME LINE'
                : isFlood
                  ? 'RIVERBANK BREACH CONFIRMED'
                  : 'TOWER FEEDER DAMAGE & 0V GRID CONFIRMED'}
            </div>
          </div>

          <div className="relative aspect-[16/10] bg-[#070E1A]">
            <canvas
              ref={canvasRef}
              width={560}
              height={350}
              data-testid="thermal-proof-canvas"
              className="w-full h-full block object-cover"
            />
          </div>
        </div>

        <div className="px-6 py-3 bg-[#0B1528] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-sm font-mono text-slate-200 tabular-nums">
          <span>ALTITUDE: {state.drone.altitudeM} m AGL</span>
          <span>
            PEAK READING:{' '}
            {isFire
              ? `${targetSensor.temperatureC}°C · ${targetSensor.smokePpm} ppm PM2.5`
              : isFlood
                ? `River ${targetSensor.waterLevelM} m · ${targetSensor.rainMmHr} mm/h`
                : `Wind ${targetSensor.windKmh} km/h · Grid ${targetSensor.gridVoltageV} V`}
          </span>
          <span>
            {state.edgeNode.id}: {state.edgeNode.model} ({state.edgeNode.payloadSizeKb || 38} KB)
          </span>
        </div>

        {/* Responder Decision Footer */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-700 max-w-xl leading-relaxed">
            <strong className="text-[#0B1528]">Human-in-the-Loop Verification:</strong>{' '}
            {isCyclone
              ? 'Record a simulated structural dispatch, or dismiss if the infrastructure is intact.'
              : 'Record a simulated dispatch or dismiss the alert. No crews are notified.'}
          </div>

          <div className="flex items-center gap-3">
            {state.verificationOutcome === 'CONFIRMED_HAZARD' ? (
              <div className="px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-sm font-semibold text-red-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                <span>Simulated Dispatch Recorded</span>
              </div>
            ) : state.verificationOutcome === 'FALSE_ALARM' ? (
              <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>{isCyclone ? 'Tower Intact · No Structural Dispatch' : 'False Alarm Averted'}</span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onDismissFalseAlarm}
                  className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isCyclone ? 'Infrastructure Intact' : 'Dismiss False Alarm'}
                </button>
                <button
                  type="button"
                  onClick={onConfirmHazard}
                  className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#D92D20] hover:bg-[#B42318] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isCyclone ? 'Confirm Infra Damage' : 'Confirm Active Hazard'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
