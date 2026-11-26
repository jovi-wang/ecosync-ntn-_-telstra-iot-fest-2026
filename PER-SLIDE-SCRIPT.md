# EcoSync-NTN — 8-Slide Presenter Script

**Telstra IoT Fest 2026 · Melbourne Finale**  
**Run time:** Aim to finish by **6:45** for a **7:00** slot. The last **0:15** is spare time, not Q&A. Quoted lines are spoken; bold cues are clicks or pauses. Time stamps are rehearsal checkpoints, not a reason to rush.

## Run of show

| Slide | Clock | What to show |
| :--- | :--- | :--- |
| 01 · Opening | 0:00–0:35 | **Pitch Brief → Slide 01** |
| 02 · Problem | 0:35–1:15 | Three gaps; the truck-roll cost is an assumption |
| 03 · Architecture | 1:15–2:05 | **Solution** tab → three-tier diagram → back to **Pitch Brief** |
| 04 · API gates | 2:05–2:55 | Slide 04; explain where the workflow stops, not every endpoint |
| 05 · Demo | 2:55–5:15 | **Use Case Demo** tab → one complete Bushfire run |
| 06 · Economics | 5:15–5:55 | **Pitch Brief → Slide 06**; point to the comparison and its assumptions |
| 07 · Pilot plan | 5:55–6:30 | Slide 07; explain what must be validated before scaling |
| 08 · Ask | 6:30–6:45 | Slide 08; leave the ask on screen |

## Slide 01 — EcoSync-NTN: Resilient Emergency Connectivity & Verification

**Start on Slide 01. Pause after the question.**

> Hi, there, I would like to propose my EcoSync-NTN solution. Imagine you’re the duty officer in East Gippsland. Smoke readings spike, then the IoT gateway goes silent. Do you send a crew, or wait for better evidence?
>
> EcoSync-NTN is designed to help officers make that call. Today I’ll show an interactive simulation: the network calls, satellite links, and aerial imagery are mocked. What’s working is the decision flow, from a lost signal to an officer’s review.

**Transition to Slide 02:**

> First, let’s look at why that decision is so difficult.

## Slide 02 — The Real-World Problem & Blind Spots

**Next slide. Point to the three gaps, not every KPI.**

> The first problem is diagnosis. A silent dashboard can’t tell you whether the gateway failed or the network path went down. The second is trust: a displaced sensor can trigger a credible-looking alert. The third is verification: a cellular-only drone can lose its control link in that same outage. Officers need better evidence before they send crews into harm’s way.

**Transition to Slide 03:**

> Our approach addresses those gaps in three tiers, while keeping the officer in control.

## Slide 03 — Signal → Insight → Decision → Action

**Select Slide 03, then click the top-bar Solution tab. Scroll to the three-tier diagram. Trace the three tiers left to right. Return to Pitch Brief, then advance to Slide 04.**

> We start with ordinary cellular telemetry. If it drops, the network status gives us context for what might have failed.
>
> Before sending out a drone, we try to recover the signal with short satellite messages from the affected gateway, where the link is available. If that link is blocked and the officer still needs evidence, the proposed third tier is aerial verification, subject to flight safety. The workflow gets evidence to the officer. It does not decide whether to dispatch a crew.

**Transition to Slide 04:**

> The key is to move between those tiers only when the evidence calls for it.

## Slide 04 — Telstra & CAMARA APIs + Cost-Control Gates

**Stay on Slide 04. Don’t read the API names on the cards.**

> The design is about knowing when to stop. Loss of Connectivity reports a disconnect. Network Availability puts it in context, and a recent location check helps assess whether the sensor moved. If service recovers, stop there. If satellite delivers the needed reading, the drone stays grounded.
>
> Only the verification path needs a location estimate, edge compute, and a Quality on Demand session. At docking, the prototype logs cleanup for both the session and the edge app.

**Transition to Slide 05:**

> Let’s follow those gates through one simulated incident.

## Slide 05 — Interactive Use Case Demo

**Follow Bushfire from baseline through docking. Don’t switch scenarios mid-flight.**

### 2:55 · Step 01 — Baseline

**Click Use Case Demo in the top bar. Select Bushfire if needed, then click Step 01 to reset. Point to SEN-02.**

> This is East Gippsland. Three gateways are reporting over cellular. We’ll follow one of them: sensor zero two.

### 3:13 · Step 02 — Outage and satellite handover

**Click Step 02 · Spike & Outage. Point to the sky-blue beam and a sensor that’s still offline.**

> I’ll trigger the outage. The mock logs show a disconnect correlated with a tower outage. The blue link means sensor zero two has switched to satellite. Notice the difference: we recovered the priority feed in this scenario, not the entire network.

### 3:41 · Step 03 — Blocked ground link and drone launch

**Click Step 03 · Canopy Block & Launch. Let the flight animation run. Don’t click Step 04 while the drone is in flight.**

> Now I’ll block the ground satellite link. The simulation records a location lookup, starts the edge app and a priority network session, and sends the drone to look. This is the more expensive path, so it’s reserved for incidents where the cheaper path isn’t enough.

### 4:07 · Step 04 — Officer review

**The proof panel opens on arrival. Show the sample imagery, click Confirm Active Hazard, then close with ×. If you close before choosing, click Step 04 to reopen.**

> Here’s the sample optical and thermal evidence. The officer can confirm the hazard or dismiss a false alarm. I’ll confirm this one. The console records the decision locally; nobody is dispatched. Closing the panel starts the return flight.

### 4:33 · Docking and cleanup

**Wait until the drone docks. Scroll to Mock Network API Logs and point to the two `DELETE 204` rows at the top.**

> These two deletion entries show how the incident ends: one releases the priority session, and the other removes the edge app. The point is to only pay for those resources while they’re needed.

### 4:57 · Optional contrast — skip if behind

**If time allows, select Cyclone → Step 02 to show the zero-volt grid blackout. Don’t run a second drone mission. In either case, return to Pitch Brief → Slide 06 by 5:15.**

> The same workflow also handles a flood or a cyclone. What changes is the evidence. Here, zero volts explains the outage, but it doesn’t tell us whether the tower is physically damaged.

**Transition to Slide 06 — say whether or not you show the optional contrast:**

> Now let’s look at when that extra verification could be worth the cost.

## Slide 06 — Business Case, Triage Economics & Operator Model

**Stay on Slide 06. Point to the $45 check and qualify the savings before saying the annual number.**

> A confirmed hazard still needs a response. We only count savings when we avoid an unnecessary trip. In our model, a forty-five-dollar check that avoids a twenty-five-hundred-dollar dispatch saves about twenty-four hundred dollars before overhead.
>
> The annual model assumes eight unverified dispatches per month and avoids sixty percent. Adding estimated network triage and battery savings takes that to about one hundred sixty-six thousand dollars in gross annual benefit per region. That’s a pilot hypothesis, not measured ROI.

**Transition to Slide 07:**

> To find out whether those assumptions hold, we need a staged pilot.

## Slide 07 — API Orchestration Evolution & Production Roadmap

**Next slide. Point to the pilot and the decision to scale.**

> First, we’d validate which signals and service profiles we can access through the Telstra sandbox and partners. Next, we’d trial three gateways in one catchment with an agency partner, agreed flight limits, and a manual fallback when the drone can’t fly. We’d expand only if the pilot shows faster recovery of priority alerts and fewer unnecessary dispatches without compromising safety.

**Transition to Slide 08:**


## Slide 08 — Thank You & Q&A

**Advance to Slide 08. Finish on the ask.**

> EcoSync-NTN helps an officer make a better call after a network outage. We’re asking for Telstra sandbox access and an agency partner to validate one catchment. Thanks for watching.

## Rehearsal notes — not spoken

- **Opening setup:** Run the app locally, use the same laptop/display resolution as the presentation, and open Pitch Brief at Slide 01. Rehearse from the top bar, not browser Back. Left/right arrows work while Pitch Brief is open.
- **One must-show moment:** SEN-02 turns blue, the officer signs off, and docking produces two deletion entries. If you’re short on time, cut the scenario contrast, not the cleanup. Keep a short local screen recording as backup.
- **If asked “what’s real?”** The state transitions, map, review controls, and logs run in the browser. Webhooks, flight, model output, and dispatch are simulated. The short-blip stop rule is proposed, not implemented. No latency, coverage, or battery-life figures have been validated in the field.
- **If asked about safety:** If satellite and safe aerial verification are both unavailable, the proposed system should surface the incident as **unverified** and hand it to existing agency procedures rather than auto-dispatching or declaring it safe. Confirm event logistics and pitch/Q&A timing against the organiser’s briefing.
