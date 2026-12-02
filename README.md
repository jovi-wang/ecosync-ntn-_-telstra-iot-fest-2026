# EcoSync-NTN: Resilient Emergency Connectivity & Verification

EcoSync-NTN is an interactive prototype for resilient emergency connectivity and hazard verification in regional Australia. It illustrates how environmental sensors, network-status signals, satellite/Non-Terrestrial Network (NTN) fallback, drone verification, and edge processing could support bushfire, flood, and cyclone response.

> **Prototype scope:** This is a front-end simulation, not a production integration. Telstra, CAMARA, satellite, edge-compute, and Quality on Demand (QoD) activity shown in the console is represented by deterministic state changes and mock API-log entries. The app does not make live API calls, run an AI model, or dispatch aircraft or emergency services.

## Background context

![When the signal goes silent: severe weather, incomplete evidence, critical decisions](SES-dashboard.png)

Imagine you are an emergency officer at an SES, CFA, or Telstra network operations centre. Your team has deployed IoT sensors across Regional Victoria, and severe weather (flood or bushfire) is underway. You are watching the monitoring dashboard when smoke readings spike, then the IoT gateway goes silent. Do you send a crew, wait for better evidence, or wait for the gateway to come back online?

A silent gateway could mean a network outage or a sensor failure, and mobile towers or fibre may be disrupted in severe weather. Sending a crew into those conditions is also a risk, so the decision is time-critical and must be made on the evidence available before the situation worsens.

EcoSync-NTN, Resilient Emergency Connectivity & Verification, provides timely evidence from multiple sources so officers can decide whether an alarm is a false alarm or whether to dispatch a crew. It uses a three-tier escalation:

1. **Cellular telemetry:** ordinary telemetry is the first check. If it drops, the network API is queried for connectivity status.
2. **Satellite fallback:** if the cellular link cannot be recovered, the signal is recovered over satellite / Non-Terrestrial Network (NTN).
3. **Drone verification:** if the link is still unstable or blocked and evidence is needed, a drone flies into the field to inspect the site and sends live imagery to a nearby edge node for assessment.

## Project imagery

A selection of the locally stored imagery used across the demo, scenario proof panels, solution view, and pitch deck:

![EcoSync-NTN emergency connectivity dashboard](src/assets/images/dashboard.png)

| Bushfire and drone connectivity | Flood catchment scenario |
|:--:|:--:|
| ![Drone monitoring a bushfire-prone landscape](src/assets/images/hero_bushfire_satellite_drone_1794792737751.jpg) | ![Aerial view of a flooded regional catchment](src/assets/images/flash_flood_catchment_1794792739404.jpg) |

| Edge-computing infrastructure | Emergency communications pitch |
|:--:|:--:|
| ![Connected edge computing servers](src/assets/images/edge_ai_mec_hub_1795051049289.jpg) | ![Drone, tower, and satellite emergency communications scene](src/assets/images/pitch_mesh_hero_1795079720226.jpg) |

## What the app demonstrates

The navigation has three views:

- **Use Case Demo** — interactive map and event flow for three scenarios:

  | Scenario | Region | Example conditions |
  |---|---|---|
  | Bushfire | East Gippsland, Victoria (`VIC-GIPPS-04`) | Smoke/temperature spike and tower outage |
  | Flood | Riverina, New South Wales (`NSW-RIVERINA-09`) | Rising water, heavy rain, and tower outage |
  | Cyclone | Townsville, Queensland (`QLD-METRO-07`) | Wind, grid-power blackout, and infrastructure checks |

- **Solution** — three-tier architecture, API catalog, Signal → Insight → Decision → Action flow, unit-cost model, and production roadmap.
- **Pitch Brief** — interactive eight-slide deck with a slide rail and left/right arrow controls. Use the top bar to switch to Solution or Use Case Demo; the selected slide is preserved when you return. Follow [`PER-SLIDE-SCRIPT.md`](PER-SLIDE-SCRIPT.md) for the click-by-click walkthrough.

### Simulated event flow

1. **Baseline — Tier 1:** Select a hazard scenario. The engine initializes its sensors, towers, drone, edge node, and baseline API-log entries.
2. **Outage — Tier 2:** The user triggers Step 02. The engine simulates a connectivity callback, network-availability result, location verification, and satellite/NTN handover. The target sensor switches to NTN; other sensors show degraded or lost cellular connectivity.
3. **Blockage — Tier 3:** The user triggers Step 03. The engine logs an NTN-occluded result, location retrieval, edge-zone discovery, edge-app deployment, and QoD session creation. The drone flight is animated in application state.
4. **Review and return:** The proof panel and Confirm/Dismiss controls are only available once the drone is on station. The choice adds a simulated QoD extension/decision log; it does not dispatch real responders. Closing the panel after a decision starts the return flight. Docking records two mock `DELETE 204` teardown entries.

These steps are user-triggered demo actions, not a live webhook-driven autonomous service. Step 03 can also apply the outage transition first if the scenario is still at baseline.

## API capabilities represented in the logs

| Capability | Demonstrated role |
|---|---|
| IoT Loss of Connectivity | Baseline subscription entry and simulated disconnect callback |
| Network Availability | Simulated regional tower diagnosis |
| Beta Location Verification | Simulated sensor geofence check |
| Satellite / NTN Messaging | Simulated telemetry handover and occlusion result |
| Beta Location Retrieval | Simulated coordinates for the drone mission |
| Simple Edge Discovery | Simulated selection of an edge zone |
| Edge Application Management | Simulated app deployment and teardown |
| Quality on Demand (QoD) | Simulated session creation, extension, and teardown |

The log entries are examples, not evidence that these services are connected to the prototype.

## Modeled outcomes and roadmap

The pitch uses an illustrative model: eight unverified dispatches per month, 60% avoided, and $2,500 per dispatch give $144,000/year. Adding assumed network triage and battery savings gives approximately **$166,200 in gross annual benefit per region before costs**. These are not measured results. The per-event estimates are not validated prices, and latency figures in the logs are scenario values, not service guarantees.

The proposed roadmap is a sandbox pilot (months 0–3), a controlled agency trial (months 3–6), then a rollout if the pilot validates safety and outcomes (months 6–12). These are proposal milestones, not deployment commitments.

### Judging criteria summary

| Criterion | Evidence presented |
|---|---|
| Problem definition | Regional emergency communications and sensor blind spots during severe hazards |
| Signal combination | Simulated reachability, network availability, location, NTN, edge, and QoD stages |
| Logical flow | Signal → Insight → Decision → Action state progression and API-log sequence |
| Measurable outcomes | Modeled cost, battery, latency, and false-alarm estimates described above |
| Dynamic behavior | Three hazard scenarios with changing telemetry, connectivity, and infrastructure state |
| API evolution | Proposed composition of Telstra, CAMARA, NTN, edge, and QoD capabilities |
| Automation | Deterministic simulation transitions with user-triggered steps and human Confirm/Dismiss controls—not a live autonomous agent |

## Run locally

**Prerequisite:** Node.js and npm.

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:3000`.

```bash
npm test       # engine tests
npm run lint   # TypeScript check
npm run build  # production build to dist/
npm run preview
```

## Technology and source layout

Built with React 19, TypeScript, Vite, Tailwind CSS v4, and Lucide icons.

```text
src/
  App.tsx                    Navigation, simulation controls, and UI state
  components/                Map, demo panels, architecture, and pitch views
  data/hackathonData.ts      API catalog, slides, modeled costs, metrics, and roadmap
  engine/ecosyncEngine.ts   Deterministic simulation transitions and mock API logs
  engine/ecosyncEngine.test.ts
  assets/                    UI imagery
  types/                     Simulation and API-log types
```

## Supporting documents

- [`ECOSYNC_NTN_PROPOSAL.md`](ECOSYNC_NTN_PROPOSAL.md) — full proposal, architecture, scenarios, API matrix, and demo walkthrough.
- [`BUSINESS_CASE.md`](BUSINESS_CASE.md) — stakeholders, modeled outcomes, cost-benefit assumptions, and rollout roadmap.
- [`JUDGING_CRITERIA_ALIGNMENT.md`](JUDGING_CRITERIA_ALIGNMENT.md) — rubric evidence, submission-field notes, and finale reminders.
- [`PER-SLIDE-SCRIPT.md`](PER-SLIDE-SCRIPT.md) — complete eight-slide presenter script.
- [`JUDGE_QA.md`](JUDGE_QA.md) — judge questions with prepared answers across network, AI/safety, and business-case topics.
- [`WORKFLOW_LOGIC_REVIEW.md`](WORKFLOW_LOGIC_REVIEW.md) — code-aligned explanation of the simulated engine flow and its boundaries.

The proposal, business case, and judging summary have been consolidated here at overview level; the linked files remain as detailed submission references. The slide script and workflow review are kept separate because they serve different purposes.
