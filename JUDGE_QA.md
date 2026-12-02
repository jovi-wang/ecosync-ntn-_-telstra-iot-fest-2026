# EcoSync-NTN — Judge Q&A Prep

## Q&A

1. Network & Telstra API Engineering Questions
Q1. "When a tower goes down, how can Beta Location Verification or Beta Location Retrieval still work if the sensor has lost cellular connectivity?"
What the judge is testing: Whether you understand how mobile-network CAMARA location APIs actually behave during an outage versus GPS polling.
How to answer:
"Both CAMARA Location Verification (v3.0.0) and Location Retrieval (v0.5.0) support a maxAge parameter (maxAge: 60 for verification, maxAge: 30 for retrieval). We aren't asking the offline device for a live GPS fix—which would fail during a blackout and drain solar batteries 3.4× faster. Instead, we query Telstra's network-cached lastLocationTime from right before the disconnect. That immediately proves the gateway stayed within its 50-meter geofence (ruling out wash-away or theft) and gives our Drone-in-a-Box verified target coordinates (12 m radius) without any extra device power."

Q2. "If the terrestrial tower is knocked out in Step 2, what network is your Quality on Demand (QoD) slice actually running over in Step 3?"
What the judge is testing: Whether QoD on a dead 4G/5G tower makes physical sense.
How to answer:
"Once Tier 1 terrestrial coverage drops, the drone's Command & Control (C2) link does not depend on the failed macro tower. The QoD QOS_E session targets the active 3GPP Release 17 Low Earth Orbit (LEO) Non-Terrestrial Network (LEO-NTN-AU-07) bearer for C2 (85 ms latency, 6.5 Mbps uplink) and delivers compressed 38 KB proof keyframes to the nearest fiber-connected Telstra Multi-Access Edge Computing (MEC) node discovered via Simple Edge Discovery—never streaming heavy raw HD video over constrained satellite bandwidth."

Q3. "Why call 8 separate APIs? Isn't that slow and over-engineered during a life-safety emergency?"
What the judge is testing: Latency vs. cost control (Logical Flow and API Evolution).
How to answer:
"Because every API call acts as a cost-control and triage gate, not a blind waterfall. Loss of Connectivity is pre-registered as an event-driven webhook—zero polling overhead. If a drop self-heals in under 2 minutes, it costs ~$0.10 and stops. If Network Availability shows the regional tower is healthy, it flags an isolated device fault for NOC and stops—saving a drone launch. Only when the tower is OUTAGE_CRITICAL, Location Verification confirms no drift, AND ground NTN is occluded (504 NTN_SIGNAL_OCCLUDED) do we spin up Simple Edge Discovery, Edge Application Management, and QoD—and we automatically terminate both via HTTP DELETE (204) the instant the drone docks, preventing any resource or billing leak."

Q4. "How do you move from mocked Telstra Developer (TDev) sandbox responses to live production?"
What the judge is testing: Production readiness (API Evolution & real-world engineering).
How to answer:
"Our engine (ecosyncEngine.ts) already aligns to the exact Telstra & CAMARA schemas and endpoints (POST /subscriptions, GET /network-availability/v1/status, CAMARA v3.0.0/v0.5.0/v1). Moving to production follows our 3-phase 12-month roadmap: rotating TDev sandbox tokens to production OAuth 2.0 client credentials with authenticated webhook sinks, adding rate-limit backoff on Network Availability polling, and establishing commercial QoD / 3GPP Rel-17 NTN SLAs during Phase 2's 3-gateway regional trial with CFA and SES before scaling past 50 gateways."

2. AI, Automation & Operational Safety Questions
Q5. "Wait—who actually presses 'Confirm Hazard' vs 'Dismiss False Alarm'? And if you have Edge-AI, why keep a human in the loop?"
What the judge is testing: Real-world accountability in emergency services (BUSINESS_CASE.md operator model).
How to answer:
"Emergency services like CFA, RFS, and SES never want a black-box AI committing physical fire trucks or crews without accountability. Our Edge-AI container (FLIR Flame-Vision, Hydro-Breach, Infra-Damage) acts as the triage filter—compressing raw aerial feeds down to a verified 38 KB optical + thermal proof card with >95% confidence. Then a CFA/SES duty officer in their existing dispatch console—or Telstra NOC for tower-damage verification in Cyclone mode—makes the final one-click sign-off in under 90 seconds from launch. The automation eliminates 60%+ of false alarms while keeping legal dispatch authority with the incident controller."

Q6. "What happens if the Edge-AI node itself is inside the disaster blackout zone?"
What the judge is testing: Single points of failure in your architecture.
How to answer:
"We deliberately designed EDGE-AI nodes (EDGE-AI-01, 02, 03) as dark-fiber-backed regional MEC facilities placed outside the immediate cellular outage radius, and we never hardcode a single node. Calling CAMARA Simple Edge Discovery (GET /simple-edge-discovery/v1/edge-cloud-zones?filter=closest) dynamically selects the closest healthy active MEC zone, and Edge Application Management (POST /appinstances) instantiates the AI vision container on demand—then tears it down when the mission ends."

Q7. "In a real bushfire or cyclone with 80 km/h winds, can a Drone-in-a-Box even fly safely—and what about CASA BVLOS regulations?"
What the judge is testing: Physical feasibility beyond software simulation.
How to answer:
"That's exactly why Tier 2 (LEO-NTN satellite relay) always runs before Tier 3 (Drone). Roughly 80%+ of tower outages are resolved at Tier 2 for ~$1.50 with zero aircraft launch. We only escalate to Tier 3 (95–120 m AGL) when ground NTN is occluded or visual damage verification is required, and telemetry wind-speed thresholds (Wind km/h tracked on every gateway) act as a pre-flight safety interlock. On regulation, Australia's CASA already approves Beyond Visual Line of Sight (BVLOS) Drone-in-a-Box corridors for emergency and critical-infrastructure inspection, and our QoD 85 ms C2 link + HTTP DELETE lifecycle directly satisfies aviation link-assurance requirements."

3. Business Case & Telstra Value Questions

Q8. "Where did you get ~$166,200/year benefit per region? Are those real numbers or made-up hackathon math?"
What the judge is testing: Commercial rigor (Measurable Outcomes).
How to answer:
"Every assumption is explicitly itemized for a single catchment (3 gateways, 1 tower, 1 Drone-in-a-Box). Industry estimates put a regional emergency truck roll at $1,800–$3,200—we used the $2,500 midpoint. Avoiding 60% of ~8 unverified dispatches/month saves $144,000/yr. Add 2 avoided Telstra NOC tower-misdiagnosis truck rolls/year at $9,000 each ($18,000/yr), plus $4,200/yr from 3.4× extended solar battery life by replacing 15-minute GPS polling (~80 mA) with event-driven Telstra network location (~20 mA). Even a single full drone verification costs ~$45 in API/ops versus $2,500 saved—netting +$2,455 per verified event."

Q9. "What's in this for Telstra commercially? Why wouldn't a state agency just buy Starlink dishes?"
What the judge is testing: Why Telstra's Network-as-a-Product (NaaP) APIs are indispensable here.
How to answer:
"A standalone satellite dish only gives you a raw pipe—it cannot tell you why a cellular site went offline, cannot verify device anti-drift without power-hungry GPS, cannot discover Telstra fiber MEC nodes, and cannot guarantee an 85 ms QoD slice for BVLOS drone C2. EcoSync-NTN turns Telstra's existing network intelligence—Loss of Connectivity, Network Availability, Location Verification/Retrieval, Edge Discovery/App Management, QoD, and LEO-NTN—into a high-margin, turnkey Emergency Resilience-as-a-Service product that Telstra can package for CFA, RFS, SES, local councils, and utilities."
