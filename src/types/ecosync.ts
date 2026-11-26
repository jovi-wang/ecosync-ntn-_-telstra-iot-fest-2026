export type AppTab = 'command' | 'architecture' | 'pitch';

export type HazardType = 'bushfire' | 'flood' | 'cyclone';

export type EscalationTier = 1 | 2 | 3;

export type ConnectivityLink =
  | 'TERRESTRIAL_5G'
  | 'DEGRADED_5G'
  | 'CELLULAR_LOST'
  | 'NTN_ORBITAL'
  | 'NTN_BLOCKED';

export type FlowStage = 'SIGNAL' | 'INSIGHT' | 'DECISION' | 'ACTION';

export type DronePhase = 'STANDBY' | 'LAUNCHING' | 'EN_ROUTE' | 'ON_STATION' | 'RETURNING';

export type VerificationOutcome = 'NONE' | 'PENDING_REVIEW' | 'CONFIRMED_HAZARD' | 'FALSE_ALARM';

export type SensorHardwareKind =
  | 'WIND_MAST'
  | 'THERMAL_CAM'
  | 'MESH_REPEATER'
  | 'WEIR_GAUGE'
  | 'CULVERT_RADAR'
  | 'RAIN_BUOY'
  | 'ANEMOMETER_METRO'
  | 'CELL_INFRA_CAM'
  | 'POWER_GRID';

export type InfraDamageCheck = 'NOMINAL' | 'CHECKING' | 'DAMAGED_BACKHAUL' | 'INTACT_POWER_OUT';

export interface GeoPoint {
  x: number; // Map SVG coordinate (0..1280)
  y: number; // Map SVG coordinate (0..540)
  lat: number;
  lng: number;
}

export interface SensorNode {
  id: string;
  name: string;
  hardwareKind: SensorHardwareKind;
  position: GeoPoint;
  geofenceRadiusM: number;
  geofenceVerified: boolean;
  link: ConnectivityLink;
  signalDbm: number;
  batteryPct: number;
  temperatureC: number;
  smokePpm: number;
  windKmh: number;
  waterLevelM: number;
  rainMmHr: number;
  surgeCmMin: number;
  gridVoltageV: number;
  infraDamageCheck: InfraDamageCheck;
  status: 'NOMINAL' | 'OFFLINE_CELLULAR' | 'NTN_ACTIVE' | 'DRONE_VERIFIED';
}

export interface CellTower {
  id: string;
  name: string;
  position: GeoPoint;
  coverageRadiusPx: number;
  operational: boolean;
}

export interface DroneUnit {
  id: string;
  stationName: string;
  homePosition: GeoPoint;
  currentPosition: GeoPoint;
  targetSensorId: string | null;
  phase: DronePhase;
  progress: number; // 0..1
  c2Link: 'IDLE' | 'NTN_QOD_PRIORITY';
  qodLatencyMs: number;
  batteryPct: number;
  altitudeM: number;
}

export interface EdgeComputeNode {
  id: string;
  name: string;
  position: GeoPoint;
  status: 'STANDBY' | 'ANALYZING_FOOTAGE' | 'PROOF_READY';
  model: string;
  payloadSizeKb: number;
  confidencePct: number;
}

export interface ApiLogEntry {
  id: string;
  timestamp: string;
  apiName:
    | 'IoT Loss of Connectivity API'
    | 'Network Availability API'
    | 'Beta Location Verification API'
    | 'Beta Location Retrieval API'
    | 'Simple Edge Discovery API'
    | 'Edge Application Management API'
    | 'Satellite / NTN Messaging API'
    | 'Quality on Demand (QoD) API';
  method: 'POST' | 'GET' | 'DELETE' | 'WEBHOOK';
  endpoint: string;
  statusCode: number;
  stage: FlowStage;
  summary: string;
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
}

export interface SimulationState {
  hazardType: HazardType;
  regionCode: string;
  regionTitle: string;
  regionBounds: string;
  tier: EscalationTier;
  towerOutageActive: boolean;
  powerOutageActive: boolean;
  canopyBlockageActive: boolean;
  targetSensorId: string;
  sensors: SensorNode[];
  tower: CellTower;
  secondaryTower?: CellTower;
  drone: DroneUnit;
  edgeNode: EdgeComputeNode;
  logs: ApiLogEntry[];
  verificationOutcome: VerificationOutcome;
  falseAlarmProbabilityPct: number;
  agenticRationale: string;
  stepIndex: number; // 0 = Normal, 1 = Outage+Spike (Tier 2), 2 = Canopy/Storm Blockage (Tier 3), 3 = On Station Visual Proof
}
