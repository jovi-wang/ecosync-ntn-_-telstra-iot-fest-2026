# EcoSync-NTN — Telstra IoT Fest 2026 Judging Criteria Alignment

Use this when completing your Brightidea submission and preparing your Melbourne finale pitch. Each Telstra judging criterion is mapped to where it is evidenced in your submission.

| # | Judging Criterion (from info doc) | Evidence in Your Submission | Where to Highlight |
|---|-----------------------------------|------------------------------|-------------------|
| 1 | **Problem Definition** — clear real-world problem and user context | Regional bushfire/flood/cyclone tower outages; CFA/RFS/SES incident controllers; Telstra NOC; local councils | `BUSINESS_CASE.md` §1; Proposal §2; Slide Deck Slide 2 |
| 2 | **Signal Combination** — multiple datasets/signals combined | Loss of Connectivity + Network Availability + Location Verification + Location Retrieval + Simple Edge Discovery + Edge App Mgmt + NTN + QoD | `TELSTRA_API_CATALOG`; Engine logs (`stage` field); Solution pipeline; Slide Deck Slide 4 |
| 3 | **Logical Flow** — Signal → Insight → Decision → Action | Explicit 4-stage pipeline with stage-tagged API logs; 3-tier escalation engine | `ecosyncEngine.ts` `stage` field; `ArchitectureView` PIPELINE_STEPS; Slide Deck Slide 3 |
| 4 | **Measurable Outcomes** — cost reduction, safety, efficiency, risk mitigation | ~$166,200/yr modeled gross benefit per region before costs; 60% of unverified dispatches assumed avoidable. Test those assumptions in a pilot. | `BUSINESS_CASE.md` §3; Slide Deck Slide 6 |
| 5 | **Dynamic Behavior** — simulation under changing conditions | 3 hazard modes (bushfire/flood/cyclone); dynamic weather overlays; tower outage; NTN occlusion; state-driven escalation | `CatchmentMap`; `MapWeatherOverlay`; `ecosyncEngine` trigger functions; Slide Deck Slide 5 |
| 6 | **API Evolution** — extend/evolve Telstra API capabilities | Composes Telstra’s 4 core APIs with CAMARA Edge Discovery, Edge Application Management, QoD & 3GPP Rel-17 Satellite/NTN | `BUSINESS_CASE.md` §2; Proposal §6; Solution API catalog; Slide Deck Slide 7 |
| 7 | **Agentic AI & Automation** — real-time/near real-time decision-making | Deterministic state transitions, automatic proof-panel opening and mock teardown. Steps are triggered by the presenter; no live agent, AI inference, or dispatch. | `ecosyncEngine.ts`; Simulated Decision Engine; Slides 3 and 5 |

---

## Brightidea Submission Field Cheat Sheet

When you click **Submit Project** on Brightidea, have these ready:

| Field | Suggested Content |
|-------|-------------------|
| **Project Title** | EcoSync-NTN: Resilient Emergency Connectivity & Verification |
| **Problem Statement** | Regional environmental IoT gateways go dark when cell towers fail during bushfire/flood/cyclone, causing unverified alerts, false-alarm truck rolls, and BVLOS drone blackspots. |
| **Solution Summary** | Self-healing emergency mesh combining Telstra Loss of Connectivity, Network Availability, Location Verification/Retrieval APIs with LEO-NTN fallback, QoD prioritised BVLOS drone C2, and Edge-AI visual proof. |
| **APIs / Capabilities Modeled** | Mock workflow: IoT Loss of Connectivity, Network Availability, Beta Location Retrieval, and Beta Location Verification, plus Simple Edge Discovery, Edge Application Management, QoD, and Satellite/NTN. No live integration. |
| **Measurable Impact** | Model assumes 60% of unverified dispatches can be avoided (~$144,000/year/region in dispatch savings). With estimated network triage and battery savings: ~$166,200 gross before costs. Validate in a pilot. |
| **Video Demo URL** | [Add your recorded walkthrough link here] |
| **Architecture Diagram URL** | [Add link to repo / architecture view] |
| **Team Members** | [List all members; confirm at least one Australia-based for Melbourne finale] |

---

## Melbourne Finale Pitch Reminders

* **Rehearsal target:** 6:45 + 0:15 spare. Slide 05 interactive demo: 2:55–5:15. Follow [`PER-SLIDE-SCRIPT.md`](PER-SLIDE-SCRIPT.md) and confirm the official slot with the organiser.
* **Venue:** Level 2, 242 Exhibition Street, Melbourne VIC 3000 (3-Dec)
* **Attendance:** At least one team member must be Australia-based and able to attend in person
* **Key message for judges:** "We don't just call one API — we combine Telstra, CAMARA Edge-AI, Quality on Demand, and Satellite/NTN signals into a gated Signal → Insight → Decision → Action pipeline with automated resource teardown."
