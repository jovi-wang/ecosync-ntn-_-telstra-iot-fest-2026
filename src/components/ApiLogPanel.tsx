import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Code2,
  Radio,
  Satellite,
  ShieldCheck,
} from 'lucide-react';
import type { ApiLogEntry, HazardType, SensorNode } from '../types/ecosync';

interface ApiLogPanelProps {
  hazardType: HazardType;
  sensors: SensorNode[];
  logs: ApiLogEntry[];
}

interface ConnectivityStyle {
  cardClass: string;
  dividerClass: string;
  badgeTextClass: string;
  label: string;
  kind: 'nominal' | 'degraded' | 'lost' | 'ntn' | 'verified';
}

function getConnectivityStyle(sensor: SensorNode): ConnectivityStyle {
  if (sensor.status === 'DRONE_VERIFIED') {
    return {
      cardClass: 'bg-blue-50/90 border-blue-300',
      dividerClass: 'border-blue-200/80',
      badgeTextClass: 'text-[#0064D2]',
      label: 'UAV Verified · NTN QoD',
      kind: 'verified',
    };
  }
  if (sensor.link === 'NTN_BLOCKED') {
    return {
      cardClass: 'bg-rose-50/95 border-rose-300',
      dividerClass: 'border-rose-200',
      badgeTextClass: 'text-[#BE123C]',
      label: 'NTN Lost · Occluded',
      kind: 'lost',
    };
  }
  if (sensor.link === 'NTN_ORBITAL') {
    return {
      cardClass: 'bg-sky-50/95 border-sky-300',
      dividerClass: 'border-sky-200',
      badgeTextClass: 'text-[#0369A1]',
      label: 'LEO Satellite NTN',
      kind: 'ntn',
    };
  }
  if (sensor.link === 'DEGRADED_5G') {
    return {
      cardClass: 'bg-amber-50/95 border-amber-300',
      dividerClass: 'border-amber-200',
      badgeTextClass: 'text-[#B45309]',
      label: `Degraded 4G/5G · Weak (${sensor.signalDbm} dBm, Unusable)`,
      kind: 'degraded',
    };
  }
  if (sensor.link === 'CELLULAR_LOST') {
    return {
      cardClass: 'bg-red-50/95 border-red-300',
      dividerClass: 'border-red-200',
      badgeTextClass: 'text-[#B91C1C]',
      label: 'Lost Connection · Offline',
      kind: 'lost',
    };
  }
  return {
    cardClass: 'bg-emerald-50/80 border-emerald-200',
    dividerClass: 'border-emerald-200/70',
    badgeTextClass: 'text-[#15803D]',
    label: 'Telstra 4G/5G',
    kind: 'nominal',
  };
}

function getSensorMetrics(
  sensor: SensorNode,
  hazardType: HazardType
): Array<{ label: string; value: string; alert?: boolean }> {
  if (hazardType === 'flood') {
    return [
      {
        label: 'River',
        value: `${sensor.waterLevelM.toFixed(1)} m`,
        alert: sensor.waterLevelM >= 3.5,
      },
      {
        label: 'Rain',
        value: `${sensor.rainMmHr} mm/h`,
        alert: sensor.rainMmHr >= 60,
      },
      {
        label: 'Surge',
        value: `+${sensor.surgeCmMin} cm/m`,
        alert: sensor.surgeCmMin >= 15,
      },
    ];
  }

  if (hazardType === 'cyclone') {
    const infraLabel =
      sensor.infraDamageCheck === 'DAMAGED_BACKHAUL'
        ? 'Feeder Dmg'
        : sensor.infraDamageCheck === 'INTACT_POWER_OUT'
          ? 'Intact · 0V'
          : sensor.infraDamageCheck === 'CHECKING'
            ? 'Check Req'
            : 'Nominal';

    return [
      {
        label: 'Wind Gust',
        value: `${sensor.windKmh} km/h`,
        alert: sensor.windKmh >= 120,
      },
      {
        label: 'Grid Power',
        value: sensor.gridVoltageV === 0 ? '0 V OUT' : `${sensor.gridVoltageV} V`,
        alert: sensor.gridVoltageV === 0,
      },
      {
        label: 'Infra Check',
        value: infraLabel,
        alert: sensor.infraDamageCheck !== 'NOMINAL',
      },
    ];
  }

  return [
    {
      label: 'Temp',
      value: `${sensor.temperatureC.toFixed(1)}°C`,
      alert: sensor.temperatureC >= 55,
    },
    {
      label: 'Smoke',
      value: `${sensor.smokePpm} ppm`,
      alert: sensor.smokePpm >= 200,
    },
    {
      label: 'Wind',
      value: `${sensor.windKmh} km/h`,
      alert: sensor.windKmh >= 45,
    },
  ];
}

export function ApiLogPanel({ hazardType, sensors, logs }: ApiLogPanelProps) {
  const [expandedLogId, setExpandedLogId] = useState<string | null>(logs[0]?.id ?? null);

  useEffect(() => {
    if (logs[0]?.id) {
      setExpandedLogId(logs[0].id);
    }
  }, [logs[0]?.id]);

  return (
    <aside
      aria-label="Simulated Telemetry and Mock Network API Logs"
      className="flex flex-col gap-5"
    >
      {/* Sensor Fleet Telemetry List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1528]">
            Catchment Sensor Gateways
          </h2>
          <span className="text-sm font-mono font-semibold text-slate-500 tabular-nums">
            {sensors.length} Nodes
          </span>
        </div>

        <div className="p-4 flex flex-col gap-3" data-testid="sensor-gateways-list">
          {sensors.map((sensor) => {
            const style = getConnectivityStyle(sensor);
            const metrics = getSensorMetrics(sensor, hazardType);

            return (
              <div
                key={sensor.id}
                data-testid={`gateway-card-${sensor.id}`}
                data-connectivity={sensor.link}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${style.cardClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#0B1528] font-mono">
                    {sensor.id} · {sensor.name}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap ${style.badgeTextClass}`}
                  >
                    {(style.kind === 'lost' || style.kind === 'degraded') && (
                      <AlertTriangle
                        className="w-4 h-4 shrink-0"
                        aria-label="Connection warning"
                      />
                    )}
                    {style.kind === 'ntn' && (
                      <Satellite className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    {style.kind === 'nominal' && (
                      <Radio className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    {style.kind === 'verified' && (
                      <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{style.label}</span>
                  </span>
                </div>

                <div
                  className={`mt-2.5 grid grid-cols-3 gap-3 pt-2.5 border-t ${style.dividerClass} font-mono tabular-nums`}
                >
                  {metrics.map((metric) => (
                    <div key={metric.label}>
                      <div className="text-xs font-sans text-slate-600">{metric.label}</div>
                      <div
                        className={`text-base sm:text-lg font-bold whitespace-nowrap ${
                          metric.alert ? 'text-[#B91C1C]' : 'text-[#0B1528]'
                        }`}
                      >
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-2 text-xs sm:text-sm text-slate-600 flex items-center justify-between font-mono tabular-nums">
                  <span>
                    {sensor.position.lat.toFixed(4)}, {sensor.position.lng.toFixed(4)}
                  </span>
                  <span>Batt {sensor.batteryPct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Telstra Network API Stream */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex-1 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[#0064D2]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#0B1528]">
              Mock Network API Logs
            </h2>
          </div>
          <span className="text-sm font-mono font-semibold text-slate-500 tabular-nums">
            {logs.length} Events
          </span>
        </div>

        <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
          {logs.map((entry) => {
            const isExpanded = expandedLogId === entry.id;
            const isError = entry.statusCode >= 500;
            return (
              <div key={entry.id} className="px-5 py-4">
                <button
                  type="button"
                  onClick={() => setExpandedLogId(isExpanded ? null : entry.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left flex items-start justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0064D2] rounded"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-500 tabular-nums">
                      <span>{entry.timestamp}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          isError ? 'text-[#DC2626]' : 'text-[#0064D2]'
                        }`}
                      >
                        {entry.method} {entry.statusCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.stage}</span>
                    </div>
                    <div className="text-base font-bold text-[#0B1528] mt-0.5">
                      {entry.apiName}
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 mt-1 leading-snug">
                      {entry.summary}
                    </p>
                  </div>
                  <span className="text-slate-400 shrink-0 mt-1">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="mt-3 bg-[#0B1528] text-slate-200 rounded-xl p-3.5 text-xs font-mono overflow-x-auto">
                    <div className="text-sky-300 mb-1.5 break-all">
                      {entry.method} {entry.endpoint}
                    </div>
                    <div className="text-slate-400 mb-1">Simulated response details:</div>
                    <pre className="whitespace-pre-wrap break-words text-emerald-300 leading-relaxed">
                      {JSON.stringify(entry.responsePayload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
