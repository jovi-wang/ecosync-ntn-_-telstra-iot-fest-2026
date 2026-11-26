export interface ApiSpecItem {
  id: string;
  name: string;
  specStandard: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'DELETE' | 'WEBHOOK';
  stage: 'SIGNAL' | 'INSIGHT' | 'DECISION' | 'ACTION';
  role: string;
}

export interface PitchSlideItem {
  slideNumber: number;
  title: string;
  /** One-line summary shown under the title in the Pitch Brief slide list. */
  navSummary: string;
  subtitle: string;
  /** 'closing' renders a minimal full-bleed Q&A placeholder (no stats / bullets). */
  layout?: 'standard' | 'closing';
  keyStats: Array<{ value: string; label: string }>;
  talkingPoints: string[];
}

export interface TriageCostRow {
  eventScenario: string;
  apiGateSequence: string;
  estimatedApiCost: string;
  valueSaved: string;
  netOutcome: string;
}

export interface RoadmapPhaseItem {
  phase: string;
  duration: string;
  milestone: string;
}

export const TELSTRA_API_CATALOG: ApiSpecItem[] = [
  {
    id: 'loss-of-connectivity',
    name: 'IoT Loss of Connectivity API',
    specStandard: 'Telstra IoT · 4 Subscription Endpoints + Push Callback',
    endpoint: '/subscriptions',
    method: 'POST',
    stage: 'SIGNAL',
    role: 'Manages pre-registered event subscriptions across 4 REST endpoints so Telstra sends near real-time webhook push callbacks—with disconnection codes—to our backend when subscribed devices lose connectivity.',
  },
  {
    id: 'network-availability',
    name: 'Network Availability API',
    specStandard: 'Telstra Network Availability v1 · Single Endpoint',
    endpoint: '/network-availability/v1/status?suburb=Orbost&postcode=3888&state=VIC',
    method: 'GET',
    stage: 'INSIGHT',
    role: 'Queries regional tower and technology availability by suburb, postcode, and state to distinguish local sensor faults from regional cell-site outages.',
  },
  {
    id: 'location-verification',
    name: 'Beta Location Verification API',
    specStandard: 'CAMARA Location Verification 3.0.0 · Single Endpoint',
    endpoint: '/location-verification/verify',
    method: 'POST',
    stage: 'INSIGHT',
    role: 'Follows CAMARA Location Verification 3.0.0 using device IP or networkAccessIdentifier and circular area (center + radius) to confirm sensors remain inside their geofence.',
  },
  {
    id: 'location-retrieval',
    name: 'Beta Location Retrieval API',
    specStandard: 'CAMARA Location Retrieval 0.5.0 · Single Endpoint',
    endpoint: '/location-retrieval/retrieve',
    method: 'POST',
    stage: 'ACTION',
    role: 'Follows CAMARA Location Retrieval 0.5.0 using device IP or networkAccessIdentifier to retrieve network-verified coordinates for autonomous Drone-in-a-Box dispatch.',
  },
  {
    id: 'ntn-messaging',
    name: 'Satellite / NTN Messaging & Data API',
    specStandard: '3GPP Rel-17 LEO NTN Bearer Relay',
    endpoint: '/ntn-connectivity/v1/messages',
    method: 'POST',
    stage: 'DECISION',
    role: 'Provides the orbital self-healing fallback channel for ground sensors and maintains the Command & Control (C2) link for BVLOS drones during cellular blackouts.',
  },
  {
    id: 'simple-edge-discovery',
    name: 'Simple Edge Discovery API',
    specStandard: 'CAMARA Simple Edge Discovery v1 · Single Endpoint',
    endpoint: '/simple-edge-discovery/v1/edge-cloud-zones?filter=closest',
    method: 'GET',
    stage: 'DECISION',
    role: 'Finds the nearest fiber-connected Telstra MEC Edge Cloud zone (EDGE-AI-01/02/03) to the UAV and incident site for ultra-low-latency frame ingestion.',
  },
  {
    id: 'edge-application-management',
    name: 'Edge Application Management API',
    specStandard: 'CAMARA Edge Application Management v1 · 3 Endpoints',
    endpoint: '/edge-application-management/v1/appinstances',
    method: 'POST',
    stage: 'ACTION',
    role: 'Onboards and instantiates the containerized AI decision engine (FLIR Flame-Vision / Hydro-Breach / Infra-Damage) onto the discovered Edge Cloud zone, then terminates it on drone dock.',
  },
  {
    id: 'qod-priority',
    name: 'Quality on Demand (QoD) API',
    specStandard: 'CAMARA Quality-On-Demand v1',
    endpoint: '/quality-on-demand/v1/sessions',
    method: 'POST',
    stage: 'ACTION',
    role: 'Follows CAMARA QoD session lifecycle to prioritize low-latency BVLOS teleoperation commands and fiber-backed Edge-AI keyframe delivery over constrained hybrid links.',
  },
];

/** Pitch Brief UI data only; narration and recording cues live in PER-SLIDE-SCRIPT.md. */
export const PITCH_SLIDE_DECK: PitchSlideItem[] = [
  {
    slideNumber: 1,
    title: 'EcoSync-NTN: Resilient Emergency Connectivity & Verification',
    navSummary: 'What should responders do when a sensor goes silent?',
    subtitle: 'Telstra IoT Fest 2026 · Interactive Simulation',
    keyStats: [
      { value: '3 Hazards', label: 'Bushfire · Flood · Cyclone' },
      { value: '3 Tiers', label: 'Cellular → Satellite → Aerial Review' },
      { value: 'Human Review', label: 'Officer Makes the Dispatch Decision' },
    ],
    talkingPoints: [
      'The Decision: Can a duty officer trust an alert when the tower carrying it has gone offline?',
      'Our Approach: Use network signals to diagnose the outage, recover priority telemetry where possible, and escalate to visual review only when needed.',
      'Today’s Demo: A browser simulation with mock API logs and proof imagery. No live integrations, flights, or dispatch.',
    ],
  },
  {
    slideNumber: 2,
    title: 'The Real-World Problem & Blind Spots',
    navSummary: 'Tower faults, false alarms & drone C2 loss',
    subtitle: 'Infrastructure Fragility, False-Alarm Fatigue & Drone Blackspots',
    keyStats: [
      { value: '~$2,500', label: 'Assumed Cost per Truck Roll' },
      { value: '8 / mo', label: 'Assumed Unverified Dispatches' },
      { value: '3 Gaps', label: 'Outage · False Alert · Verification' },
    ],
    talkingPoints: [
      'Outage Diagnosis: A silent dashboard cannot tell the officer whether the device failed or the network path is down.',
      'False-Alarm Exposure: A drifting or displaced sensor can lead to an unnecessary crew deployment.',
      'Verification Gap: A cellular-only drone can lose its control link during the same outage.',
    ],
  },
  {
    slideNumber: 3,
    title: 'Signal → Insight → Decision → Action',
    navSummary: '3 tiers: 4G/5G → LEO satellite → drone',
    subtitle: 'Three Tiers of Resilience · Keep the Officer in Control',
    keyStats: [
      { value: 'Tier 1', label: 'Telstra 4G/5G Cellular Nominal' },
      { value: 'Tier 2', label: 'Low Earth Orbit (LEO) NTN Relay' },
      { value: 'Tier 3', label: 'Drone + Fiber-Backed Edge AI' },
    ],
    talkingPoints: [
      'Tier 1 — Cellular: Collect normal telemetry and correlate a disconnect with network status.',
      'Tier 2 — Satellite: Try to recover short priority messages from the affected gateway when the link is available.',
      'Tier 3 — Aerial Review: If ground telemetry is blocked or evidence is missing, request visual verification with an approved flight; an officer decides whether to dispatch.',
    ],
  },
  {
    slideNumber: 4,
    title: 'Telstra & CAMARA APIs + Cost-Control Gates',
    navSummary: '8 capabilities modeled · Escalate only when needed',
    subtitle: 'Proposed Cost Gates · The Demo Shows the Escalation Path',
    keyStats: [
      { value: '4 APIs', label: 'Telstra Connectivity & Location' },
      { value: '4 More', label: 'Satellite · Edge Discovery · Edge App · QoD' },
      { value: 'DELETE 204', label: 'Simulated Session & App Cleanup' },
    ],
    talkingPoints: [
      'Diagnose First: Combine Loss of Connectivity with Network Availability; a recent location check can flag possible sensor drift.',
      'Try the Cheaper Path: Stop if service recovers. If satellite delivers the needed telemetry, keep the drone grounded.',
      'Verify & Release: When visual evidence is needed, model location retrieval, edge deployment, and a QoD session. End the session and app at docking.',
    ],
  },
  {
    slideNumber: 5,
    title: 'Interactive Use Case Demo',
    navSummary: 'Follow one East Gippsland bushfire incident',
    subtitle: 'Bushfire Walkthrough · Flood and Cyclone Also Available',
    keyStats: [
      { value: 'SEN-02', label: 'Follow One Sensor' },
      { value: '4 Steps', label: 'Baseline → Outage → Launch → Review' },
      { value: '2 DELETEs', label: 'Mock Teardown Events at Docking' },
    ],
    talkingPoints: [
      'Step 01 — Baseline: Three gateways reporting over cellular in East Gippsland.',
      'Step 02 — Outage: The target sensor switches to satellite; the others remain degraded or offline.',
      'Steps 03–04 — Proof & Cleanup: Simulate ground-link blockage, review sample imagery, record the officer’s decision, and watch the drone dock.',
    ],
  },
  {
    slideNumber: 6,
    title: 'Business Case, Triage Economics & Operator Model',
    navSummary: 'When a $45 check can avert a $2,500 dispatch',
    subtitle: 'Illustrative Regional Economics · Assumptions, Not Measured Results',
    keyStats: [
      { value: '~$45', label: 'Modeled Drone Check' },
      { value: '~$2,455', label: 'If One Truck Roll Is Avoided' },
      { value: '~$166k', label: 'Modeled Gross Annual Benefit / Region' },
    ],
    talkingPoints: [
      'Dispatch Savings Assumption: 8 unverified dispatches/month × 60% avoided × $2,500 × 12 months = $144k/year.',
      'Gross Benefit: Adding $18k in network triage and $4.2k in battery maintenance gives $166.2k before deployment and operating costs.',
      'Operator Model: A confirmed hazard still requires a dispatch. The economic gain comes from avoiding unnecessary trips.',
    ],
  },
  {
    slideNumber: 7,
    title: 'API Orchestration Evolution & Production Roadmap',
    navSummary: 'Sandbox → controlled trial → scale if validated',
    subtitle: 'Proposed 12-Month Plan · Each Phase Depends on the Last',
    keyStats: [
      { value: '0–3 mo', label: 'Validate Sandbox Access' },
      { value: '3–6 mo', label: 'Proposed Controlled Trial' },
      { value: '6–12 mo', label: 'Scale Only If Validated' },
    ],
    talkingPoints: [
      'Sandbox: Check signal quality, location freshness, and which carrier, satellite, and QoD capabilities are actually available.',
      'One Catchment: Trial three gateways with an agency partner. Test flight approvals, weather limits, and the fallback when verification is unavailable.',
      'Scale Decision: Expand only if we recover priority alerts faster and avoid unnecessary dispatches without compromising safety.',
    ],
  },
  {
    slideNumber: 8,
    title: 'Thank You & Q&A',
    navSummary: 'Open floor for questions',
    subtitle: '',
    layout: 'closing',
    keyStats: [],
    talkingPoints: [],
  },
];

export const TRIAGE_COST_MODEL: TriageCostRow[] = [
  {
    eventScenario: 'Minor blip (self-heals < 2 min)',
    apiGateSequence: 'Loss of Connectivity webhook only (gate stops)',
    estimatedApiCost: '~$0.10',
    valueSaved: '$0 (no escalation)',
    netOutcome: '-$0.10',
  },
  {
    eventScenario: 'Tower down, Non-Terrestrial Network (NTN) recovers telemetry',
    apiGateSequence: 'Loss of Connectivity + Network Availability + Location Verify + NTN',
    estimatedApiCost: '~$1.50',
    valueSaved: '$0 (no truck roll)',
    netOutcome: '-$1.50',
  },
  {
    eventScenario: 'Tower down, NTN occluded → Unmanned Aerial Vehicle (UAV) confirms hazard',
    apiGateSequence: 'Full simulated escalation, edge/QoD setup, and mock teardown',
    estimatedApiCost: '~$45.00',
    valueSaved: '$0 (dispatch still required)',
    netOutcome: '-$45 (verification cost)',
  },
  {
    eventScenario: 'Tower down, NTN occluded → UAV proves false alarm',
    apiGateSequence: 'Full simulated escalation, edge/QoD setup, and mock teardown',
    estimatedApiCost: '~$45.00',
    valueSaved: '$2,500 (truck roll avoided)',
    netOutcome: '+$2,455',
  },
];

export const IMPLEMENTATION_ROADMAP: RoadmapPhaseItem[] = [
  {
    phase: 'Phase 1: Sandbox Pilot',
    duration: 'Months 0–3',
    milestone: 'Validate Telstra sandbox integration, location freshness, and the availability of satellite, edge, and Quality on Demand capabilities.',
  },
  {
    phase: 'Phase 2: Agency Trial',
    duration: 'Months 3–6',
    milestone: 'Find an agency partner for a controlled trial with three gateways, flight approvals, weather limits, and a manual fallback.',
  },
  {
    phase: 'Phase 3: Conditional Rollout',
    duration: 'Months 6–12',
    milestone: 'Expand only if the pilot validates safety, alert recovery time, dispatch savings, and production integration requirements.',
  },
];

export const IMPACT_METRICS = [
  {
    value: '3 Tiers',
    label: 'Cellular · Satellite · Aerial Review',
    detail: 'Priority telemetry may be recovered over satellite where coverage and signal allow.',
  },
  {
    value: '60%',
    label: 'Assumed Dispatches Avoided',
    detail: 'Edge Artificial Intelligence (Edge-AI) thermal drone confirmation stops ~$144k/yr in unnecessary CFA, RFS, and SES truck rolls.',
  },
  {
    value: '3.4×',
    label: 'Modeled Battery Life Target',
    detail: 'Network-layer location verification replaces continuous power-heavy Global Positioning System (GPS) polling (~80 mA → ~20 mA).',
  },
  {
    value: '~$166.2k',
    label: 'Modeled Gross Benefit / Region / Year',
    detail: 'Combines false-alarm savings, Network Operations Centre (NOC) misdiagnosis avoidance, and battery lifecycle gains.',
  },
];
