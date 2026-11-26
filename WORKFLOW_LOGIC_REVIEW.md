# EcoSync-NTN — Code-Aligned Workflow Logic Review

This document describes the behavior implemented in the current repository. The app is a deterministic front-end simulation: API calls, responses, dispatch outcomes, and edge operations are represented by local state changes and log entries. There is no backend connection to Telstra, CAMARA, satellite services, edge infrastructure, or emergency-service dispatch.

## 1. Where the workflow lives

- `src/App.tsx` owns the simulation state, connects UI controls to engine functions, advances drone flight on a timer, and opens/closes the proof panel.
- `src/components/CatchmentMap.tsx` exposes the four demo steps: baseline/reset, outage, blockage/drone launch, and proof review.
- `src/engine/ecosyncEngine.ts` implements the deterministic state transitions and adds mock API-log entries.
- `src/components/ThermalProofPanel.tsx` and `src/components/EscalationTracker.tsx` provide the Confirm and Dismiss controls.
- `src/engine/ecosyncEngine.test.ts` tests initial states, scenario geometry, escalation, flight, verification, return, and teardown behavior.

The supported scenarios are bushfire (`VIC-GIPPS-04`), flood (`NSW-RIVERINA-09`), and cyclone (`QLD-METRO-07`). Changing scenario or resetting recreates the selected scenario's initial state.

## 2. Implemented flow

| Phase / UI action | Code path | State and mock-log behavior |
|---|---|---|
| **Baseline — Tier 1** | `createInitialSimulationState()` | Creates scenario sensors, tower(s), drone, and edge node. The initial local log list includes a simulated `POST /subscriptions` entry and `GET /network-availability/v1/status?...` entry. These are not network requests. |
| **Step 02 — outage / Tier 2** | `handleTriggerOutage()` → `triggerSpikeAndTowerOutage()` | Target sensor `SEN-02` switches to `NTN_ORBITAL`; other sensors become degraded or cellular-lost. The log list gains a disconnect `WEBHOOK`, network-availability `GET`, location-verification `POST`, and NTN messaging `POST`. The state moves to Tier 2. Cyclone mode also simulates a grid blackout and zero grid voltage. |
| **Step 03 — blockage / Tier 3** | `handleTriggerCanopyBlockage()` → `triggerCanopyBlockageAndDrone()` | If the scenario is still at baseline, the engine first applies the outage transition. It then changes the target link to `NTN_BLOCKED`, logs a simulated NTN `504`, location retrieval, edge discovery, edge-app deployment, and QoD session creation, and sets the drone to `LAUNCHING`. The state moves to Tier 3 with verification pending. |
| **Outbound flight and proof** | `advanceDroneFlight()` called by the `App.tsx` interval | While Tier 3 flight is active, the app advances the position every 250 ms. On arrival, the drone becomes `ON_STATION`, the edge node becomes `PROOF_READY`, and the proof panel opens. The coordinates and proof values are scenario data, not live measurements or model output. |
| **Confirm / Dismiss** | `resolveDroneVerification()` | Adds a mock QoD `/extend` log and sets the selected outcome. Its `dispatchStatus` and `truckRollSaved` fields are simulated; no dispatch API or real crew notification occurs. In the proof panel, return starts when the panel is closed after a decision. If the decision is made from the escalation tracker while the panel is closed, the app starts the return immediately. |
| **Return and dock** | `startDroneReturn()` followed by `advanceDroneFlight()` | The drone returns through timer-driven state changes. At dock, the engine adds QoD session `DELETE` and Edge Application Management `DELETE` log entries (both status `204`) and returns the drone and edge node to standby. Teardown is recorded at docking, not when return is first requested. |

Step 03 is user-triggered; there is no sensor-driven or webhook-driven automatic escalation. Step 04 can reopen the panel while the drone is on station. Outage and launch actions do not repeat without a reset, and the engine accepts a single Confirm/Dismiss decision only after arrival.

## 3. Mock API-log sequence

The engine records the following representative capabilities and endpoints in local state:

| Stage | Logged operation |
|---|---|
| Initial state | `POST /subscriptions`; `GET /network-availability/v1/status?...` |
| Step 02 — Signal / Insight / Decision | Loss-of-connectivity webhook; `GET /network-availability/v1/status?...`; `POST /location-verification/verify`; `POST /ntn-connectivity/v1/messages` |
| Step 03 — Decision / Action | NTN `504` with `NTN_SIGNAL_OCCLUDED`; `POST /location-retrieval/retrieve`; `GET /simple-edge-discovery/v1/edge-cloud-zones?filter=closest`; `POST /edge-application-management/v1/appinstances`; `POST /quality-on-demand/v1/sessions` |
| Operator outcome | `POST /quality-on-demand/v1/sessions/{sessionId}/extend` |
| Docking | `DELETE /quality-on-demand/v1/sessions/{sessionId}`; `DELETE /edge-application-management/v1/appinstances/{appInstanceId}` |

The exact path, payload, and display text are hard-coded simulation data. For example, the baseline includes a subscription creation entry, but the engine does not implement subscription polling or subscription deletion. No HTTP client sends these entries to an API.

## 4. What is and is not automated

**Implemented:** deterministic state transitions; manual scenario and step controls; timer-based drone animation; automatic opening of the proof panel on arrival; mock API-log creation; and mock teardown entries at docking.

**Not implemented:** live webhook ingestion, real network/API calls, production credentials or token handling, network polling, a short-blip timeout gate, a runtime API cost calculator, an AI/vision model, real drone control, authenticated operator roles, or real emergency-service dispatch.

The interface and supporting pitch data describe cost gates and estimated event costs, but `TRIAGE_COST_MODEL` in `src/data/hackathonData.ts` is presentation content. The engine does not calculate those costs or use them to decide whether to escalate. Likewise, references to a duty officer describe the intended operating model; the prototype only exposes generic Confirm and Dismiss controls.

## 5. Earlier review claims corrected

The following statements from the previous version of this review did not match the current code and have been removed or qualified:

- **“QoD session teardown is missing”** — incorrect. `advanceDroneFlight()` logs QoD and edge-app `DELETE` teardown when the drone docks; the tests assert these entries.
- **“There is no cost model”** — incomplete. The Pitch Brief contains illustrative per-event costs and the business case contains modeled annual benefits. These are not runtime calculations or validated prices.
- **“There is no production path”** — the code remains a simulation, but proposal/business-case material does describe a proposed sandbox-to-production roadmap. That roadmap is documentation, not implemented integration.
- **“Every disconnect triggers the full cascade”** — not an accurate description of the current UI. The user manually triggers Step 02 and Step 03. The engine does not implement production triage thresholds; Step 03 can apply the outage transition first if needed.

## 6. Verification

The current engine test suite covers initial scenario states, tower outages, Tier 3 escalation, drone flight, Confirm/Dismiss, return-to-box, teardown logs, geodesic calculations, and scenario resets. Run it with:

```bash
npm test
```

Related project documentation:

- `README.md` — repository setup and project overview.
- `ECOSYNC_NTN_PROPOSAL.md` — proposed architecture, scenarios, API catalog, and judge demo.
- `BUSINESS_CASE.md` — stakeholders, modeled outcomes, and proposed rollout.
- `JUDGING_CRITERIA_ALIGNMENT.md` — judging rubric mapping and submission notes.
- `PER-SLIDE-SCRIPT.md` — presenter script and timing.

Treat the roadmap, cost, latency, coverage, and impact figures in pitch documents as proposed or modeled assumptions unless independently validated.
