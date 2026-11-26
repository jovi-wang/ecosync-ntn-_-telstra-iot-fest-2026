# EcoSync-NTN: Resilient Emergency Connectivity & Verification — Business Case

**Project:** EcoSync-NTN: Resilient Emergency Connectivity & Verification  
**Submission:** Telstra IoT Fest 2026  
**Use Case:** Regional bushfire, flood, and cyclone resilience for Australian emergency services  
**Primary Users:** CFA (Vic), RFS (NSW), SES (multi-state), Telstra Network Operations Centre (NOC), local councils, Emergency Management Victoria (EMV)

---

## 1. Problem Definition

### 1.1 The real-world problem

When extreme bushfires, floods, or cyclones strike regional Australia, the terrestrial 4G/5G towers carrying critical environmental warnings are often the first assets to fail. They lose power, suffer thermal damage, or saturate with public traffic — precisely when telemetry is most vital.

Today, emergency agencies face three operational blind spots:

| Blind Spot | Consequence | Current State |
|------------|-------------|---------------|
| **Infrastructure fragility** | Remote IoT gateways go dark during tower outages; responders cannot distinguish a dead sensor from a severed network path | Sensors treated as "silent = dead" |
| **False-alarm fatigue** | Dust, wildlife, displaced sensors, or smoke drift trigger threshold alerts; scarce trucks roll into hazardous terrain on false alarms | Unverified telemetry dispatches |
| **BVLOS drone blackspots** | Standard 4G/5G drones lose Command & Control (C2) once terrestrial towers fail, preventing visual confirmation in disaster zones | No aerial verification in blackout zones |

### 1.2 User context

**CFA / RFS / SES Incident Controllers** need to decide within minutes whether to commit trucks and volunteers to remote, hazardous terrain. A false alarm wastes an estimated **$1,800–$3,200 per truck roll** (fuel, crew time, vehicle wear, opportunity cost) and puts responders at risk. A missed hazard costs lives and property.

**Telstra NOC Engineers** need to distinguish regional infrastructure outages from isolated device faults so they can prioritise restoration crews correctly.

**Local Councils & EMV** need auditable, network-verified situational awareness across regional catchments during declared emergencies.

### 1.3 Why existing approaches fall short

- Standalone sensor telemetry cannot tell *why* a device went offline.
- Continuous GPS polling on solar gateways drains batteries in remote sites.
- Drones reliant on terrestrial 4G/5G lose C2 exactly when towers fail.
- No current solution combines network reachability, location verification, satellite fallback, and edge-AI visual proof into one deterministic workflow.

---

## 2. Solution Overview

EcoSync-NTN proposes a resilient emergency-connectivity and verification workflow for environmental IoT gateways by combining Telstra’s four core hackathon sandbox APIs with satellite/NTN fallback, Quality on Demand (QoD), and Edge-AI drone verification:

**Signal → Insight → Decision → Action**

1. **Signal:** IoT Loss of Connectivity API push callbacks + Network Availability API tower-status polling detect terrestrial drops and regional outages.
2. **Insight:** Beta Location Verification API confirms sensors remain geofenced (ruling out wash-away or GPS spoofing); Network Availability API diagnoses infrastructure blackout vs device fault.
3. **Decision:** A deterministic three-tier agentic escalation engine attempts Tier 2 LEO-NTN orbital fallback; if smoke/canopy occludes the ground NTN link, it escalates to Tier 3 autonomous Drone-in-a-Box dispatch.
4. **Action:** Beta Location Retrieval API supplies network-verified coordinates; QoD API provisions a prioritised BVLOS C2 slice; Edge-AI MEC nodes compress footage into a 38 KB keyframe for human-in-the-loop sign-off before crews deploy.

**API Orchestration Evolution:** Composes Telstra’s four core sandbox APIs with 3GPP Rel-17 Satellite/NTN, CAMARA Simple Edge Discovery, Edge Application Management, and Quality on Demand (QoD) into a gated 8-API pipeline with automated `DELETE` teardown.

---

## 3. Measurable Outcomes & Business Impact

All figures below are assumptions for one regional catchment (3 gateways, 1 tower, 1 Drone-in-a-Box station). They are not measured results, confirmed prices, or service guarantees. Savings only accrue on a truck roll that is actually avoided.

### 3.1 Impact metrics

| Metric | Target | Basis / Assumption |
|--------|--------|-------------------|
| **False-alarm truck rolls avoided** | 60% assumed | 8 unverified dispatches/month per region × $2,500 avg. cost per roll × 60% avoided = ~$12,000/month in modeled savings |
| **Priority alert recovery** | Measure in pilot | NTN may maintain visibility where satellite coverage and signal allow |
| **Remote sensor battery longevity** | 3.4× model target | Compare periodic GPS polling against event-driven network location checks on representative hardware |
| **BVLOS C2 link latency** | 85 ms example in the UI | Hard-coded simulation value; test provider support and actual performance in controlled conditions |
| **Edge-AI keyframe size** | 38 KB | Local inference + compression before satellite backhaul, avoiding raw video over constrained links |
| **Time-to-visual-confirmation** | < 90 seconds | Drone launch to on-station visual proof via network-retrieved coordinates |

### 3.2 Cost-benefit model (12-month, single region)

| Item | Annual Cost / Benefit | Notes |
|------|----------------------|-------|
| False-alarm truck rolls avoided | +$144,000 benefit | 8 dispatches/month × $2,500 × 12 months × 60% avoided |
| Sensor battery maintenance | +$4,200 modeled benefit | Assumes 12 avoided swaps at $350 per swap; validate the actual reduction in the pilot |
| Truck roll safety risk mitigation | Qualitative | Reduced volunteer exposure to hazardous terrain and blackout zones |
| Tower outage misdiagnosis cost avoided | +$18,000 benefit | 2 false tower-truck rolls/yr × $9,000 avg. NOC false-truck-roll cost |
| **Gross modeled annual benefit** | **~$166,200 per region** | Before pilot, deployment, and operating costs. Not net ROI. |

### 3.3 Risk mitigation value

- **Responder safety:** Aerial visual confirmation prevents deployment into active fire fronts, flash-flood zones, or cyclone-damaged infrastructure.
- **Network restoration prioritisation:** NOC can distinguish `OUTAGE_CRITICAL` (tower down) from `NOT_CONNECTED` (device fault), reducing mean-time-to-restore for critical sites.
- **Compliance:** Network-verified geofencing provides auditable evidence of asset location during declared emergencies for council and state reporting.

---

## 4. Stakeholder Value Map

| Stakeholder | Value Delivered | Evidence in Prototype |
|-------------|----------------|----------------------|
| **CFA / RFS / SES** | Verified hazard before committing crews; fewer false-alarm dispatches | Tier 3 drone dispatch + Edge-AI thermal proof modal with Confirm/Dismiss decision |
| **Telstra NOC** | Infrastructure vs device-fault diagnosis; tower health correlation | Network Availability API `OUTAGE_CRITICAL` diagnosis; Loss of Connectivity `disconnectionCode` callbacks |
| **Local Councils** | Auditable asset location during floods/fires | Beta Location Verification `verificationResult: TRUE`, 99% match rate, 50 m geofence |
| **EMV / State Gov** | Regional situational awareness across bushfire/flood/cyclone zones | Three-mode simulation (VIC-GIPPS-04, NSW-RIVERINA-09, QLD-METRO-07) |
| **Telstra (product)** | Demonstrated API extensibility and NaaP roadmap alignment | 8-API Telstra + CAMARA Edge + NTN/QoD orchestration with automated teardown |

---

## 5. Implementation Roadmap

| Phase | Duration | Milestone |
|-------|----------|-----------|
| **Phase 1: Sandbox Pilot** | Months 0–3 | Validate all four Telstra sandbox APIs + NTN/QoD in TDev sandbox; demonstrate Signal→Insight→Decision→Action in simulation |
| **Phase 2: Agency Trial** | Months 3–6 | Controlled trial with one CFA/SES region; 3 gateways + 1 Drone-in-a-Box; measure false-alarm reduction and battery life |
| **Phase 3: State Rollout** | Months 6–12 | Expand to 50+ gateways across VIC/NSW/QLD; integrate with agency CAD/dispatch systems and production OAuth SLAs |

---

## 6. Alignment with Telstra IoT Fest 2026 Judging Criteria

| Criterion | How EcoSync-NTN Addresses It |
|-----------|------------------------------|
| **Problem Definition** | Regional emergency blind spots during tower outages; named users (CFA, RFS, SES, Telstra NOC) |
| **Signal Combination** | Loss of Connectivity + Network Availability + Location Verification + Location Retrieval + NTN + QoD combined into one workflow |
| **Logical Flow** | Explicit Signal → Insight → Decision → Action pipeline with stage-tagged API logs in the engine |
| **Measurable Outcomes** | Quantified cost reduction, safety, battery longevity, and latency with stated assumptions |
| **Dynamic Behavior** | Three hazard modes (bushfire/flood/cyclone) with dynamic weather overlays, tower outages, NTN occlusion, and state-driven escalation |
| **API Evolution** | Composes Telstra’s 4 core APIs with CAMARA Edge Discovery, Edge Application Management, QoD, and 3GPP Rel-17 Satellite/NTN |
| **Agentic AI & Automation** | Deterministic three-tier agentic escalation engine automating failover, drone dispatch, and human-in-the-loop verification |

---

## 7. Why This Is a Strong Telstra IoT Fest Submission

- **Systems-level thinking:** Goes beyond calling a single API; combines four core Telstra sandbox APIs with CAMARA Edge Discovery, Edge Application Management, QoD, and 3GPP Rel-17 Satellite/NTN.
- **Real-world viability:** Grounded in Australian emergency services (CFA, RFS, SES) with costed benefits and a phased rollout.
- **Working prototype:** Live, interactive simulation with three hazard modes, deterministic engine, and full API log inspection.
- **Telstra NaaP alignment:** Directly demonstrates network-powered IoT signals driving proactive automated operations, matching Telstra’s stated IoT vision.

---
