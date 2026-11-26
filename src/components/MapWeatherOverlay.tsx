import type { SimulationState } from '../types/ecosync';

interface MapWeatherOverlayProps {
  state: SimulationState;
}

const RAIN_STREAKS_BASELINE = Array.from({ length: 18 }, (_, i) => ({
  x: 45 + ((i * 71) % 1200),
  y: 26 + ((i * 89) % 440),
  len: 22 + (i % 3) * 8,
  opacity: 0.2,
  width: 1.3,
}));

const RAIN_STREAKS_SEVERE = Array.from({ length: 54 }, (_, i) => ({
  x: 24 + ((i * 67 + (i % 4) * 19) % 1240),
  y: 16 + ((i * 53 + (i % 5) * 29) % 485),
  len: 30 + (i % 4) * 10,
  opacity: 0.28 + (i % 3) * 0.1,
  width: i % 3 === 0 ? 2.1 : 1.4,
}));

export function MapWeatherOverlay({ state }: MapWeatherOverlayProps) {
  const isFire = state.hazardType === 'bushfire';
  const isFlood = state.hazardType === 'flood';
  const isCyclone = state.hazardType === 'cyclone';
  const isSevere = state.towerOutageActive || state.stepIndex >= 1;
  const targetSensor = state.sensors.find((s) => s.id === state.targetSensorId) ?? state.sensors[0];

  const badgeText = isFire
    ? isSevere
      ? `WEATHER: SMOKE PLUMES · ${targetSensor.smokePpm} ppm`
      : `WEATHER: LIGHT HAZE · ${targetSensor.smokePpm} ppm`
    : isFlood
      ? isSevere
        ? `WEATHER: HEAVY RAIN · ${targetSensor.rainMmHr} mm/h`
        : `WEATHER: LIGHT RAIN · ${targetSensor.rainMmHr} mm/h`
      : isSevere
        ? `WEATHER: WIND GUSTS · ${targetSensor.windKmh} km/h`
        : `WEATHER: COASTAL BREEZE · ${targetSensor.windKmh} km/h`;

  const badgeStroke = isFire
    ? isSevere
      ? '#FB923C'
      : '#4ADE80'
    : isFlood
      ? isSevere
        ? '#38BDF8'
        : '#FACC15'
      : isSevere
        ? '#A78BFA'
        : '#38BDF8';

  return (
    <g
      className="pointer-events-none"
      data-testid={`weather-overlay-${state.hazardType}`}
      data-weather-intensity={isSevere ? 'severe' : 'baseline'}
    >
      <defs>
        <radialGradient id="smokePlumeWarmGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB923C" stopOpacity="0.42" />
          <stop offset="45%" stopColor="#94A3B8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#64748B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="smokePlumeAshGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#94A3B8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="floodStormCloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity={isSevere ? '0.32' : '0.12'} />
          <stop offset="55%" stopColor="#0F172A" stopOpacity={isSevere ? '0.24' : '0.08'} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="cycloneVortexGrad" cx="22%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity={isSevere ? '0.28' : '0.10'} />
          <stop offset="50%" stopColor="#0EA5E9" stopOpacity={isSevere ? '0.18' : '0.07'} />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* BUSHFIRE: Semi-transparent drifting smoke plumes */}
      {isFire && (
        <g className={isSevere ? 'animate-weather-drift' : ''}>
          {/* Ambient smoke wisps at baseline; billowing plumes across ridge in active fire */}
          <ellipse
            cx="890"
            cy="285"
            rx={isSevere ? 210 : 120}
            ry={isSevere ? 115 : 58}
            transform="rotate(-18 890 285)"
            fill="url(#smokePlumeWarmGrad)"
            opacity={isSevere ? 0.94 : 0.48}
          />
          <ellipse
            cx="1020"
            cy="205"
            rx={isSevere ? 245 : 130}
            ry={isSevere ? 118 : 56}
            transform="rotate(-22 1020 205)"
            fill="url(#smokePlumeAshGrad)"
            opacity={isSevere ? 0.9 : 0.44}
          />
          <ellipse
            cx="590"
            cy="235"
            rx={isSevere ? 175 : 95}
            ry={isSevere ? 85 : 42}
            transform="rotate(-14 590 235)"
            fill="url(#smokePlumeAshGrad)"
            opacity={isSevere ? 0.68 : 0.28}
          />
          {isSevere && (
            <>
              <ellipse
                cx="780"
                cy="365"
                rx="165"
                ry="82"
                transform="rotate(-12 780 365)"
                fill="url(#smokePlumeWarmGrad)"
                opacity="0.86"
              />
              <ellipse
                cx="1145"
                cy="145"
                rx="210"
                ry="98"
                transform="rotate(-24 1145 145)"
                fill="url(#smokePlumeAshGrad)"
                opacity="0.86"
              />
              {/* Drifting plume curl ribbons */}
              <path
                d="M 865 348 Q 950 285 1045 250 T 1245 135"
                fill="none"
                stroke="#FDBA74"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.2"
              />
              <path
                d="M 895 362 Q 995 310 1105 270 T 1275 185"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="20"
                strokeLinecap="round"
                opacity="0.16"
              />
              {/* Faint ember particles carried in the plume */}
              {[
                { x: 942, y: 318, r: 2.4 },
                { x: 978, y: 286, r: 2.0 },
                { x: 1020, y: 255, r: 2.5 },
                { x: 1072, y: 222, r: 1.9 },
                { x: 1124, y: 190, r: 2.2 },
                { x: 882, y: 326, r: 2.4 },
                { x: 765, y: 332, r: 1.8 },
              ].map((ember, idx) => (
                <circle
                  key={`ember-${idx}`}
                  cx={ember.x}
                  cy={ember.y}
                  r={ember.r}
                  fill="#FB923C"
                  opacity="0.64"
                />
              ))}
            </>
          )}
        </g>
      )}

      {/* FLOOD: Semi-transparent storm cloud wash & diagonal rainfall intensity */}
      {isFlood && (
        <g>
          <rect width="1280" height="540" fill="url(#floodStormCloudGrad)" />

          <g className={isSevere ? 'animate-rain-fall' : ''}>
            {(isSevere ? RAIN_STREAKS_SEVERE : RAIN_STREAKS_BASELINE).map((drop, idx) => (
              <line
                key={`rain-${idx}`}
                x1={drop.x}
                y1={drop.y}
                x2={drop.x - drop.len * 0.36}
                y2={drop.y + drop.len}
                stroke={idx % 2 === 0 ? '#BAE6FD' : '#7DD3FC'}
                strokeWidth={drop.width}
                strokeLinecap="round"
                opacity={drop.opacity}
              />
            ))}
          </g>

          {isSevere && (
            <g fill="none" stroke="#BAE6FD" strokeWidth="1.2" opacity="0.32">
              <ellipse cx="320" cy="222" rx="22" ry="7" />
              <ellipse cx="565" cy="245" rx="28" ry="9" />
              <ellipse cx="890" cy="318" rx="24" ry="8" />
              <ellipse cx="485" cy="442" rx="20" ry="6" />
            </g>
          )}
        </g>
      )}

      {/* CYCLONE: Semi-transparent coastal squall wash & sweeping wind gusts */}
      {isCyclone && (
        <g>
          <rect width="1280" height="540" fill="url(#cycloneVortexGrad)" />

          <g
            fill="none"
            strokeLinecap="round"
            className="animate-wind-gust"
          >
            {(isSevere
              ? [
                  { d: 'M 40 92 Q 360 32 760 98 T 1245 78', color: '#38BDF8', w: 2.6, op: 0.42 },
                  { d: 'M 25 188 Q 390 125 795 196 T 1265 170', color: '#A78BFA', w: 3.0, op: 0.46 },
                  { d: 'M 65 282 Q 450 220 865 288 T 1255 256', color: '#7DD3FC', w: 2.4, op: 0.38 },
                  { d: 'M 35 372 Q 420 315 840 385 T 1240 355', color: '#A78BFA', w: 2.8, op: 0.44 },
                  { d: 'M 80 465 Q 480 412 925 480 T 1250 448', color: '#38BDF8', w: 2.4, op: 0.38 },
                  { d: 'M 140 138 C 280 96, 440 164, 595 130', color: '#DDD6FE', w: 1.9, op: 0.34 },
                  { d: 'M 640 336 C 790 296, 955 366, 1135 322', color: '#BAE6FD', w: 2.0, op: 0.34 },
                ]
              : [
                  { d: 'M 60 120 Q 380 86 720 126', color: '#38BDF8', w: 1.8, op: 0.22 },
                  { d: 'M 90 280 Q 430 245 810 286', color: '#7DD3FC', w: 1.8, op: 0.2 },
                  { d: 'M 140 445 Q 480 412 860 450', color: '#A78BFA', w: 1.6, op: 0.18 },
                ]
            ).map((gust, idx) => (
              <path
                key={`gust-${idx}`}
                d={gust.d}
                stroke={gust.color}
                strokeWidth={gust.w}
                strokeDasharray={isSevere ? '28 16 12 16' : '18 22'}
                opacity={gust.op}
              />
            ))}
          </g>

          {/* Gust vector chevrons during severe cyclone wind */}
          {isSevere && (
            <g fill="none" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" opacity="0.46">
              <polyline points="265,142 280,148 267,156" />
              <polyline points="688,184 703,190 690,198" />
              <polyline points="518,342 533,348 520,356" />
              <polyline points="965,244 980,250 967,258" />
              <polyline points="862,468 877,474 864,482" />
            </g>
          )}
        </g>
      )}

      {/* Semi-Transparent Weather Overlay Telemetry Badge */}
      <g transform="translate(24, 30)" data-testid="weather-overlay-badge">
        <rect
          x="0"
          y="0"
          width="278"
          height="28"
          rx="6"
          fill="#0B1528"
          fillOpacity="0.82"
          stroke={badgeStroke}
          strokeOpacity="0.75"
          strokeWidth="1.2"
        />
        <text
          x="12"
          y="18"
          fill="#F8FAFC"
          fontSize="11.5"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
        >
          {badgeText}
        </text>
      </g>
    </g>
  );
}
