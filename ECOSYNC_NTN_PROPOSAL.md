# EcoSync-NTN: Resilient Emergency Connectivity & Verification

**Submission:** Telstra IoT Fest 2026  
**Finale Venue:** Level 2, 242 Exhibition Street, Melbourne VIC 3000  
**Core Flow:** $\text{Signal} \longrightarrow \text{Insight} \longrightarrow \text{Decision} \longrightarrow \text{Action}$

> This is a proposed architecture. The console is a front-end simulation: endpoints, link performance, imagery and dispatch outcomes are illustrative. For the current deck and click cues, use [`PER-SLIDE-SCRIPT.md`](PER-SLIDE-SCRIPT.md).

---

## 1. Executive Summary

When extreme bushfires or floods hit regional Australia, the terrestrial 4G/5G towers carrying critical environmental warnings are often the first assets to lose power, suffer thermal damage, or saturate with public traffic. At the same time, unverified alerts from dust, smoke drift, or displaced field sensors force emergency responders (CFA, RFS, SES) to dispatch scarce trucks on dangerous false alarms.

**EcoSync-NTN** proposes a resilient emergency-connectivity and verification workflow for environmental IoT gateways. By combining **Telstra’s four core TDev Hackathon Network APIs** with **LEO Satellite/NTN fallback**, **Quality on Demand (QoD)** prioritization, **Beyond Visual Line of Sight (BVLOS) Drone-in-a-Box dispatch**, and a regional **Edge-AI MEC Compute Node** (`EDGE-AI-01` / `EDGE-AI-02`), EcoSync-NTN aims to recover priority telemetry where coverage allows and give officers visual evidence before committing crews.

---

## 2. Real-World Problem & Opportunity

1. **Infrastructure Blackspots During Peak Crisis:** Regional macro cell sites (`TWR-GIPPS-04`, `TWR-RIV-09`) can fail right when smoke particulate levels (`485 ppm`), temperature (`78.6°C`), or river levels (`5.4 m`) surge. Standard IoT deployments treat a cellular disconnect as silence or a dead sensor.
2. **High False-Alarm Truck Rolls:** Sending fire tankers or swift-water rescue teams into remote catchments based purely on threshold spikes wastes critical resources and endangers responders.
3. **Drone BVLOS C2 Loss:** Conventional drones rely on terrestrial LTE/5G links for Command & Control (C2) and video downlink, losing control precisely when terrestrial towers go offline.
4. **Heavy Raw Video Over Constrained Backhaul:** Streaming uncompressed aerial footage over satellite links saturates narrow emergency channels—requiring localized Edge-AI keyframe inference and compression (`38 KB` verified keyframes) before reaching command HQ.

---

## 3. Solution Architecture & Three-Tier Escalation

EcoSync-NTN runs a deterministic, state-driven escalation engine (`src/engine/ecosyncEngine.ts`) across three resilience tiers:

### Tier 1 — Terrestrial Telstra 4G/5G (`STANDBY / NOMINAL`)
* Environmental gateways report continuous temperature, smoke particulate (`ppm`), and water height (`m`) over Telstra `5G_SA` / `LTE_M`.
* **IoT Loss of Connectivity API** pre-registers event subscriptions (`POST /subscriptions`, managed via `GET /subscriptions`, `GET /subscriptions/{subscriptionId}`, `DELETE /subscriptions/{subscriptionId}`) so Telstra can push near real-time callbacks with disconnection codes.
* **Network Availability API** (`GET /network-availability/v1/status?suburb=...&postcode=...&state=...`) monitors regional cell site health (`TWR-GIPPS-04`, `TWR-RIV-09`, `TWR-METRO-07`).

### Tier 2 — Self-Healing Satellite / NTN Failover (`SIGNAL -> INSIGHT -> DECISION`)
* When a cell tower fails during an environmental surge:
  1. **IoT Loss of Connectivity API** delivers a near real-time push callback (`WEBHOOK /callbacks/telstra/loss-of-connectivity` from the pre-registered `POST /subscriptions` subscription) including `disconnectionCode: RADIO_LINK_FAILURE_EUTRAN_LOSS` on the target gateway.
  2. **Network Availability API** (`GET /network-availability/v1/status?suburb=...&postcode=...&state=...`) confirms `OUTAGE_CRITICAL` on the regional cell site—diagnosing an infrastructure blackout rather than dead sensor hardware.
  3. **Beta Location Verification API (CAMARA Location Verification 3.0.0)** (`POST /location-verification/verify`) accepts `device` (`ipv4Address` or `networkAccessIdentifier`) and `area` (`center` + `radius`), proving at the telecom network layer that the sensor remains anchored inside its `50 m` geofence (`verificationResult: TRUE`, 99% match rate), ruling out flood wash-away or GPS spoofing while saving battery.
  4. **Satellite / NTN Messaging API (3GPP Rel-17)** (`POST /ntn-connectivity/v1/messages`) activates the radiating `LEO-NTN-AU-07` orbital relay (`640 ms` latency) so emergency telemetry continues flowing.

### Tier 3 — BVLOS Drone Dispatch & Fiber-Backed Edge-AI Footage Analysis (`ACTION`)
* If heavy smoke/eucalyptus canopy or storm cloudburst occludes the ground node’s satellite uplink (`SNR -14 dB`, `504 NTN_SIGNAL_OCCLUDED`), or when responder visual confirmation is required (`False-Alarm Risk: 38%`):
  1. **Beta Location Retrieval API (CAMARA Location Retrieval 0.5.0)** (`POST /location-retrieval/retrieve`) accepts `device` (`ipv4Address` or `networkAccessIdentifier`) and supplies network-verified coordinates (`12 m` circle) directly to the nearest solar Drone-in-a-Box (`UAV-BOX-01`, `UAV-BOX-02`, or `UAV-BOX-03`).
  2. **Simple Edge Discovery API (CAMARA Simple Edge Discovery v1)** (`GET /simple-edge-discovery/v1/edge-cloud-zones?filter=closest`) discovers the closest fiber-connected Telstra MEC zone (`EDGE-AI-01` / `EDGE-AI-02` / `EDGE-AI-03`) to the UAV and incident zone.
  3. **Edge Application Management API (CAMARA Edge Application Management v1)** (`POST /edge-application-management/v1/appinstances`) instantiates the hazard-specific AI decision container (`FLIR Flame-Vision v3`, `Hydro-Breach Vision v2`, or `Infra-Damage Vision v4`) onto that MEC zone and returns its ingest endpoint (`198.51.100.42:8443`).
  4. **Quality on Demand (QoD) API (CAMARA QoD v1)** (`POST /quality-on-demand/v1/sessions`, extended via `/extend` and released via `DELETE` on dock) provisions a `QOS_E` priority slice (illustrative `85 ms` latency and `6.5 Mbps` uplink) binding the UAV (`203.42.88.14`) to the newly deployed Edge-AI server (`198.51.100.42`).
  5. **Fiber-Backed Edge-AI MEC Compute Node (`EDGE-AI-01` / `EDGE-AI-02` / `EDGE-AI-03`)** connects via dark fiber (non-radiating wireless footprint) and ingests real-time UAV optical and FLIR thermal frames, compressing actionable visual proof into a `38 KB` keyframe for immediate human-in-the-loop sign-off (`CONFIRMED_HAZARD` vs `FALSE_ALARM`). Once the operator signs off and closes the proof modal, the drone disconnects its Edge-AI telemetry link and flies home to its `UAV-BOX` solely over the active `LEO-NTN-AU-07` QoD C2 link, followed by `DELETE` teardown of the QoD session and Edge-AI app instance upon docking.

---

## 4. Tri-Scenario Deployments in the Demo Prototype

The interactive demo models three geographically distinct Australian hazard environments with custom map themes, coordinates, tower positions, Edge-AI compute nodes, and hardware-specific sensor icons:

| Deployment Attribute | Bushfire (`VIC-GIPPS-04`) | Flood (`NSW-RIVERINA-09`) | Cyclone (`QLD-METRO-07`) |
| :--- | :--- | :--- | :--- |
| **Region** | East Gippsland Alpine Forest & Timberline (`1.5 km` scale) | Riverina Stormwater & Floodplain Basin (`2.2 km` scale) | Townsville Coastal Metro & CBD Power Grid (`1.8 km` scale) |
| **Visual GIS Theme & Weather Layer** | Deep green alpine topography, dense eucalyptus canopy zone, alpine fire trails + semi-transparent drifting **smoke plumes** (`MapWeatherOverlay`) | Ochre/amber floodplain, turbid yellow river, stormwater culvert weir & levee embankment + dynamic **rainfall intensity** streaks (`MapWeatherOverlay`) | Metropolitan coastal city grid, Coral Sea harbor, architectural **station / hospital / building / substation SVG icons** transitioning into dark blackout + sweeping **wind gusts** (`MapWeatherOverlay`) |
| **Telstra Macro / Small Cell** | `TWR-GIPPS-04` (`r=335 px`) | `TWR-RIV-09` (`r=335 px`) + `TWR-RIV-09B` (`r=140 px`, positioned adjacent to `SEN-03` with zero coverage overlap) | `TWR-METRO-07` (`r=315 px`) + `TWR-METRO-07B` (`r=135 px`, positioned adjacent to `SEN-03` with zero coverage overlap) |
| **Consistent Sensor Fleet (`SEN-01` – `SEN-03`)** | `SEN-01` Wind Mast, `SEN-02` Thermal IR & Smoke Pod, `SEN-03` Mesh Repeater (`Temp / Smoke / Wind`) | `SEN-01` Ultrasonic Weir Gauge, `SEN-02` Culvert Radar Pod, `SEN-03` Rain & Buoy Gauge (`River / Rain / Surge`) | `SEN-01` Coastal Anemometer, `SEN-02` CBD Telecoms & Grid Watch, `SEN-03` Substation Sensor (`Wind Gust / Grid Power / Infra Check`) |
| **BVLOS Drone Hangar** | `UAV-BOX-01` (Solar Drone-in-a-Box Alpha) | `UAV-BOX-02` (Floodplain Depot Drone-in-a-Box) | `UAV-BOX-03` (Metro Rooftop Drone-in-a-Box) |
| **Edge-AI Compute Node (Fiber-Backed)** | `EDGE-AI-01` (`FLIR Flame-Vision v3`, static dark-fiber trunk) | `EDGE-AI-02` (`Hydro-Breach Vision v2`, static dark-fiber trunk) | `EDGE-AI-03` (`Infra-Damage Vision v4`, static dark-fiber trunk placed east/right of `UAV-BOX-03` clear of metro CBD) |

---

## 5. Telstra Network API Integration Matrix

| API / Capability | Spec / Endpoint(s) | Pipeline Stage | Implementation Role |
| :--- | :--- | :--- | :--- |
| **IoT Loss of Connectivity API** | 4 Subscription Endpoints (`POST/GET/DELETE /subscriptions`, `GET /subscriptions/{subscriptionId}`) + Push Callback | Signal | Pre-registers device subscriptions so Telstra pushes near real-time callbacks with `disconnectionCode` when 4G/5G drops. |
| **Network Availability API** | `GET /network-availability/v1/status?suburb&postcode&state` | Insight | Queries regional tower availability by suburb, postcode, and state to diagnose infrastructure outages (`TWR-GIPPS-04` / `TWR-RIV-09` / `TWR-METRO-07`). |
| **Beta Location Verification API** | CAMARA Location Verification 3.0.0 (`POST /location-verification/verify`) | Insight | Verifies device (`ipv4Address` / `networkAccessIdentifier`) within `area` (`center` + `radius`) to confirm `50 m` geofence integrity. |
| **Beta Location Retrieval API** | CAMARA Location Retrieval 0.5.0 (`POST /location-retrieval/retrieve`) | Action | Retrieves network-verified `area` (`center` + `radius`) for BVLOS Drone-in-a-Box dispatch using device IP or NAI. |
| **Simple Edge Discovery API** | CAMARA Simple Edge Discovery v1 (`GET /simple-edge-discovery/v1/edge-cloud-zones?filter=closest`) | Decision | Finds the closest fiber-connected Telstra MEC zone (`EDGE-AI-01/02/03`) to the UAV and incident site. |
| **Edge Application Management API** | CAMARA Edge Application Management v1 (`POST /apps`, `POST /appinstances`, `DELETE /appinstances/{id}`) | Action | Deploys the hazard-specific AI decision container onto the discovered MEC zone and tears it down upon UAV dock. |
| **Satellite / NTN Messaging API** | 3GPP Rel-17 (`POST /ntn-connectivity/v1/messages`) | Decision | Establishes radiating `LEO-NTN-AU-07` orbital relay when terrestrial backhaul fails. |
| **Quality on Demand (QoD) API** | CAMARA QoD v1 (`POST /quality-on-demand/v1/sessions`, `/extend`, `DELETE`) | Action | Models a QoD session linking the UAV (`203.42.88.14`) to the deployed Edge-AI server (`198.51.100.42`), releasing on dock. |

---

## 6. Telstra NaaP & CAMARA Edge Orchestration Evolution

To extend Telstra’s Network-as-a-Product (NaaP) capabilities from passive outage alerts into full multi-bearer disaster operations, EcoSync-NTN composes Telstra’s four core connectivity and location APIs with **3GPP Rel-17 Satellite/NTN**, **CAMARA Simple Edge Discovery**, **CAMARA Edge Application Management**, and **CAMARA Quality on Demand (QoD)** into an 8-API gated pipeline:

1. **Cost-Gated Signal Progression:** `Loss of Connectivity` webhooks and `Network Availability` queries stop non-outage device faults at Gate 1 before incurring orbital or aerial dispatch costs.
2. **Dynamic Edge & Slice Lifecycle:** `Simple Edge Discovery` locates the closest fiber-connected Telstra MEC zone, `Edge Application Management` deploys the hazard vision container on demand, `QoD` prioritizes the UAV-to-Edge uplink (`85 ms` C2), and paired `DELETE` calls release both the QoD slice and Edge container the instant the drone docks.

---

## 7. Application Architecture & Implemented Console

Built with **React 19, TypeScript, Tailwind CSS v4, and Vite**, the prototype implements three focused views designed for live executive judging:

1. **Use Case Demo (`Use Case Demo`):**
   * Full-width interactive GIS tactical map (`1280x540` SVG in `CatchmentMap.tsx`) featuring three distinct themes: green alpine forest (Bushfire), yellow river floodplain (Flood), and coastal metropolitan CBD grid (Cyclone) rendered with dedicated SVG icons for civic/port/transit stations, regional hospital with backup-lit cross, office tower, telecom exchange, commercial complex, and municipal substation. Switching between hazard use cases automatically resets the simulation cleanly back to `STEP 01`.
   * **Static Fiber Edge-AI vs. Radiating Satellite NTN & Clean Dual-Tower Sectors:** Regional `EDGE-AI` MEC nodes (`EDGE-AI-01`, `EDGE-AI-02`, and `EDGE-AI-03` positioned east/right of `UAV-BOX-03` away from the Cyclone CBD) display a static dark-fiber optic trunk conduit, solid ring, and `STATIC FIBER` status with zero wireless ripple, whereas `LEO-NTN-AU-07` animates staggered radiating orbital ripples and RF wave arcs indicating active transmission. In Flood and Cyclone modes, the secondary small-cell towers (`TWR-RIV-09B` and `TWR-METRO-07B`) sit close to `SEN-03` with tightened coverage radii (`140 px` / `135 px`) so their sectors do not overlap the primary macro tower coverage circles.
   * **Dynamic Semi-Transparent Weather Overlay (`MapWeatherOverlay.tsx`):** Dynamically renders hazard- and severity-scaled atmospheric layers over the map—drifting smoke plumes & embers for Bushfire, diagonal rainfall intensity & ripples for Flood, and sweeping coastal wind gusts for Cyclone—paired with a live telemetry weather badge.
   * **Consistent Sensor Fleet (`SEN-01`, `SEN-02`, `SEN-03`) & Smooth Round-Trip Drone Flight:** All three hazard modes standardize on `SEN-01`, `SEN-02` (target), and `SEN-03`. In `STEP 03`, the BVLOS quadcopter flies smoothly from its hangar box to `SEN-02` over ~4.25 seconds while streaming to `EDGE-AI`, then opens the Step 04 proof modal. Once the operator selects **Confirm Damage / Hazard** or **Infrastructure Intact / Dismiss False Alarm** and closes the popup, `startDroneReturn` breaks the Edge-AI transmission link and initiates a smooth ~4.2s return-to-box flight over the `LEO-NTN-AU-07` QoD C2 link until docked (`DOCKED`).
   * **Live Catchment Sensor Gateways & Logs (`ApiLogPanel.tsx`, `EscalationTracker.tsx`, `ThermalProofPanel.tsx`):** Displays hazard-specific telemetry (`Temp/Smoke/Wind`, `River/Rain/Surge`, `Wind Gust/Grid Power/Infra Check`), color-coded connectivity cards, expandable Telstra/CAMARA/NTN API JSON logs, 3-Tier Escalation Ladder, and Dual Optical + Animated Thermal/Infra Proof modal.
2. **Solution (`Solution`):**
   * High-level 3-Tier Escalation Ladder system architecture diagram (`EscalationArchitectureDiagram.tsx`) featuring hardware and API icons across an interactive network topology schematic (Terrestrial 4G/5G -> LEO-NTN -> BVLOS Drone + Static Dark-Fiber Edge-AI + DELETE teardown) and cost-gated API tier cards (with no demo-state tracking clutter), followed by the `Signal -> Insight -> Decision -> Action` visual pipeline and full 8-API Telstra/CAMARA/NTN capability table.
3. **Pitch Brief (`Pitch Brief`):**
   * Eight-slide deck with a slide rail and arrow controls. Use the top bar for **Solution** and **Use Case Demo**; the deck retains the selected slide. Narration and rehearsal timings live in [`PER-SLIDE-SCRIPT.md`](PER-SLIDE-SCRIPT.md).

---

## 8. Measurable Outcomes

* **Alert recovery:** Measure the proportion of priority alerts recovered and time to recovery during a tower outage or blocked ground link.
* **Avoided dispatches:** The economic model assumes 60% of unverified dispatches could be avoided. A controlled agency trial would test this.
* **Battery life:** The 3.4× estimate is a target, to be tested on deployed gateways.
* **Drone link and proof:** The 85 ms latency and 38 KB keyframe are simulation values, not demonstrated performance or a provider commitment.

---

## 9. Scenario Walkthrough Reference

For the actual pitch, use the 2:20 Bushfire walkthrough and optional Cyclone contrast in [`PER-SLIDE-SCRIPT.md`](PER-SLIDE-SCRIPT.md). The notes below describe alternative views, not the timed route.

1. **Baseline (`STEP 01 · Normal 5G Grid`):** Show East Gippsland (`VIC-GIPPS-04`) green forest grid with light smoke haze overlay, `TWR-GIPPS-04` healthy, static dark-fiber `EDGE-AI-01` (`STATIC FIBER · AI READY`), radiating `LEO-NTN-AU-07` orbital ripples in orbit, and `SEN-01`, `SEN-02`, `SEN-03` online in green `Telstra 4G/5G`.
2. **Tower Outage + Weather Intensification (`STEP 02 · Spike & Outage`):** Trigger `TWR-GIPPS-04` failure while `SEN-02` surges to `485 ppm` smoke / `78.6°C` and drifting smoke plumes thicken. Show `SEN-01` shifting to amber **Degraded 4G/5G**, `SEN-03` showing **Lost Connection**, and `SEN-02` engaging the radiating sky-blue `LEO-NTN-AU-07` beam.
3. **Flood & Cyclone Contrast + Round-Trip UAV (`STEP 03` & `STEP 04`):** Toggle **Flood** (automatically resetting cleanly to `STEP 01` with `TWR-RIV-09B` covering `SEN-03` cleanly without overlapping `TWR-RIV-09`), then toggle **Cyclone** (`QLD-METRO-07`) to show real station/hospital/building icons, non-overlapping `TWR-METRO-07B` next to `SEN-03`, wind gust overlay, CBD blackout (`0 V OUT`), and static fiber `EDGE-AI-03` situated east/right of `UAV-BOX-03` clear of the CBD. Launch `STEP 03` to watch the deliberate ~4.25s outbound flight of `UAV-BOX-03` to `SEN-02` streaming to `EDGE-AI-03`, select **Confirm Infra Damage** or **Infrastructure Intact** in the Step 04 proof modal, and close the popup to watch the drone break its `EDGE-AI-03` uplink and fly back over `LEO-NTN-AU-07` C2 to dock inside `UAV-BOX-03`.
