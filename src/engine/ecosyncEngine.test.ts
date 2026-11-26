import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDroneFlight,
  calculateHaversineDistanceMeters,
  createInitialSimulationState,
  interpolateGeoPoint,
  resolveDroneVerification,
  startDroneReturn,
  switchHazardType,
  triggerCanopyBlockageAndDrone,
  triggerSpikeAndTowerOutage,
} from './ecosyncEngine';

test('initial state starts in Tier 1 nominal cellular connectivity with 3 sensors', () => {
  const state = createInitialSimulationState('bushfire');
  assert.equal(state.tier, 1);
  assert.equal(state.regionCode, 'VIC-GIPPS-04');
  assert.equal(state.tower.id, 'TWR-GIPPS-04');
  assert.equal(state.tower.operational, true);
  assert.equal(state.sensors.length, 3);
  assert.deepEqual(
    state.sensors.map((s) => s.id),
    ['SEN-01', 'SEN-02', 'SEN-03']
  );
  assert.equal(state.drone.phase, 'STANDBY');
  assert.equal(state.edgeNode.id, 'EDGE-AI-01');
  assert.equal(state.edgeNode.status, 'STANDBY');
  assert.ok(state.sensors.every((s) => s.link === 'TERRESTRIAL_5G'));
});

test('flood mode uses SEN-01, SEN-02, SEN-03, covers all 3 sensors across two towers, and keeps EDGE-AI-02 outside coverage', () => {
  const fire = createInitialSimulationState('bushfire');
  const flood = createInitialSimulationState('flood');

  assert.equal(flood.regionCode, 'NSW-RIVERINA-09');
  assert.equal(flood.tower.id, 'TWR-RIV-09');
  assert.equal(flood.drone.id, 'UAV-BOX-02');
  assert.equal(flood.edgeNode.id, 'EDGE-AI-02');
  assert.deepEqual(
    flood.sensors.map((s) => s.id),
    ['SEN-01', 'SEN-02', 'SEN-03']
  );
  assert.equal(flood.targetSensorId, 'SEN-02');
  assert.notEqual(flood.tower.position.x, fire.tower.position.x);
  assert.notEqual(flood.drone.homePosition.x, fire.drone.homePosition.x);
  assert.notEqual(flood.edgeNode.position.x, fire.edgeNode.position.x);

  assert.ok(
    Math.hypot(
      fire.edgeNode.position.x - fire.tower.position.x,
      fire.edgeNode.position.y - fire.tower.position.y
    ) > fire.tower.coverageRadiusPx
  );
  assert.ok(
    Math.hypot(
      flood.edgeNode.position.x - flood.tower.position.x,
      flood.edgeNode.position.y - flood.tower.position.y
    ) > flood.tower.coverageRadiusPx
  );
  assert.ok(flood.secondaryTower);
  assert.ok(
    Math.hypot(
      flood.edgeNode.position.x - flood.secondaryTower.position.x,
      flood.edgeNode.position.y - flood.secondaryTower.position.y
    ) > flood.secondaryTower.coverageRadiusPx
  );
  for (const s of fire.sensors) {
    assert.ok(
      Math.hypot(s.position.x - fire.tower.position.x, s.position.y - fire.tower.position.y) <=
        fire.tower.coverageRadiusPx,
      `${s.id} should be inside fire tower coverage`
    );
  }
  for (const s of flood.sensors) {
    const inPrimary =
      Math.hypot(s.position.x - flood.tower.position.x, s.position.y - flood.tower.position.y) <=
      flood.tower.coverageRadiusPx;
    const inSecondary =
      Math.hypot(
        s.position.x - flood.secondaryTower.position.x,
        s.position.y - flood.secondaryTower.position.y
      ) <= flood.secondaryTower.coverageRadiusPx;
    assert.ok(inPrimary || inSecondary, `${s.id} should be inside a flood tower coverage`);
  }
  const floodTowerDist = Math.hypot(
    flood.secondaryTower.position.x - flood.tower.position.x,
    flood.secondaryTower.position.y - flood.tower.position.y
  );
  assert.ok(
    floodTowerDist > flood.tower.coverageRadiusPx + flood.secondaryTower.coverageRadiusPx,
    'Flood small tower TWR-RIV-09B should not overlap primary macro tower TWR-RIV-09'
  );
  const floodSen03 = flood.sensors.find((s) => s.id === 'SEN-03')!;
  assert.ok(
    Math.hypot(
      floodSen03.position.x - flood.secondaryTower.position.x,
      floodSen03.position.y - flood.secondaryTower.position.y
    ) <= flood.secondaryTower.coverageRadiusPx,
    'Flood small tower TWR-RIV-09B should sit close to and cover SEN-03'
  );
});

test('cyclone mode creates metropolitan grid layout with SEN-01/02/03, handles power blackout, and inspects infrastructure damage', () => {
  const cyclone = createInitialSimulationState('cyclone');
  assert.equal(cyclone.regionCode, 'QLD-METRO-07');
  assert.equal(cyclone.tower.id, 'TWR-METRO-07');
  assert.equal(cyclone.secondaryTower?.id, 'TWR-METRO-07B');
  assert.equal(cyclone.edgeNode.id, 'EDGE-AI-03');
  assert.deepEqual(
    cyclone.sensors.map((s) => s.id),
    ['SEN-01', 'SEN-02', 'SEN-03']
  );
  assert.equal(cyclone.targetSensorId, 'SEN-02');
  assert.equal(cyclone.powerOutageActive, false);
  assert.ok(cyclone.sensors.every((s) => s.gridVoltageV === 240));

  for (const s of cyclone.sensors) {
    const inPrimary =
      Math.hypot(s.position.x - cyclone.tower.position.x, s.position.y - cyclone.tower.position.y) <=
      cyclone.tower.coverageRadiusPx;
    const inSecondary =
      Math.hypot(
        s.position.x - cyclone.secondaryTower!.position.x,
        s.position.y - cyclone.secondaryTower!.position.y
      ) <= cyclone.secondaryTower!.coverageRadiusPx;
    assert.ok(inPrimary || inSecondary, `${s.id} should be inside cyclone tower coverage`);
  }
  const cycloneTowerDist = Math.hypot(
    cyclone.secondaryTower!.position.x - cyclone.tower.position.x,
    cyclone.secondaryTower!.position.y - cyclone.tower.position.y
  );
  assert.ok(
    cycloneTowerDist > cyclone.tower.coverageRadiusPx + cyclone.secondaryTower!.coverageRadiusPx,
    'Cyclone small tower TWR-METRO-07B should not overlap primary macro tower TWR-METRO-07'
  );
  const cycloneSen03 = cyclone.sensors.find((s) => s.id === 'SEN-03')!;
  assert.ok(
    Math.hypot(
      cycloneSen03.position.x - cyclone.secondaryTower!.position.x,
      cycloneSen03.position.y - cyclone.secondaryTower!.position.y
    ) <= cyclone.secondaryTower!.coverageRadiusPx,
    'Cyclone small tower TWR-METRO-07B should sit close to and cover SEN-03'
  );
  assert.ok(
    cyclone.edgeNode.position.x > cyclone.drone.homePosition.x,
    'EDGE-AI-03 should be placed to the right side of UAV-BOX-03, away from CBD city core'
  );
  assert.ok(
    Math.hypot(
      cyclone.edgeNode.position.x - cyclone.tower.position.x,
      cyclone.edgeNode.position.y - cyclone.tower.position.y
    ) > cyclone.tower.coverageRadiusPx
  );
  assert.ok(
    Math.hypot(
      cyclone.edgeNode.position.x - cyclone.secondaryTower!.position.x,
      cyclone.edgeNode.position.y - cyclone.secondaryTower!.position.y
    ) > cyclone.secondaryTower!.coverageRadiusPx
  );

  const blackout = triggerSpikeAndTowerOutage(cyclone);
  assert.equal(blackout.powerOutageActive, true);
  assert.equal(blackout.tower.operational, false);
  assert.equal(blackout.secondaryTower?.operational, false);
  assert.ok(blackout.sensors.every((s) => s.gridVoltageV === 0));
  assert.equal(blackout.sensors[0]?.link, 'DEGRADED_5G');
  assert.equal(blackout.sensors[1]?.link, 'NTN_ORBITAL');
  assert.equal(blackout.sensors[1]?.infraDamageCheck, 'CHECKING');
  assert.equal(blackout.sensors[2]?.link, 'CELLULAR_LOST');

  const uav = advanceDroneFlight(triggerCanopyBlockageAndDrone(blackout), 1);
  assert.equal(uav.drone.phase, 'ON_STATION');
  assert.equal(uav.edgeNode.status, 'PROOF_READY');
  assert.equal(uav.sensors[1]?.infraDamageCheck, 'DAMAGED_BACKHAUL');
});

test('triggerSpikeAndTowerOutage turns nominal 4G/5G into degraded weak signal or NTN/lost and logs updated Telstra/CAMARA endpoints', () => {
  const initial = createInitialSimulationState('bushfire');
  const next = triggerSpikeAndTowerOutage(initial);

  assert.equal(next.tier, 2);
  assert.equal(next.towerOutageActive, true);
  assert.equal(next.tower.operational, false);
  assert.ok(
    next.sensors.every((s) => s.link !== 'TERRESTRIAL_5G'),
    'no sensor should remain on nominal TERRESTRIAL_5G during tower outage'
  );
  assert.equal(next.sensors[0]?.link, 'DEGRADED_5G');
  const sen02 = next.sensors.find((s) => s.id === 'SEN-02');
  assert.equal(sen02?.link, 'NTN_ORBITAL');
  assert.equal(sen02?.geofenceVerified, true);
  assert.ok(sen02 && sen02.smokePpm > 400);

  const locLog = next.logs.find((l) => l.apiName === 'IoT Loss of Connectivity API');
  const netLog = next.logs.find((l) => l.apiName === 'Network Availability API');
  const verLog = next.logs.find((l) => l.apiName === 'Beta Location Verification API');
  const ntnLog = next.logs.find((l) => l.apiName === 'Satellite / NTN Messaging API');

  assert.ok(locLog && locLog.method === 'WEBHOOK' && 'disconnectionCode' in locLog.responsePayload);
  assert.ok(netLog && netLog.endpoint.startsWith('/network-availability/v1/status?'));
  assert.ok(
    verLog &&
      verLog.endpoint === '/location-verification/verify' &&
      'networkAccessIdentifier' in (verLog.requestPayload.device as Record<string, unknown>)
  );
  assert.ok(ntnLog && ntnLog.endpoint === '/ntn-connectivity/v1/messages');

  const floodOutage = triggerSpikeAndTowerOutage(createInitialSimulationState('flood'));
  assert.equal(floodOutage.tower.operational, false);
  assert.equal(floodOutage.secondaryTower?.operational, false);
  assert.equal(floodOutage.sensors[0]?.id, 'SEN-01');
  assert.equal(floodOutage.sensors[0]?.link, 'DEGRADED_5G');
});

test('triggerCanopyBlockageAndDrone escalates to Tier 3 and launches UAV with QoD C2 and CAMARA v0.5.0 Retrieval', () => {
  const step1 = triggerSpikeAndTowerOutage(createInitialSimulationState('flood'));
  const step2 = triggerCanopyBlockageAndDrone(step1);

  assert.equal(step2.tier, 3);
  assert.equal(step2.canopyBlockageActive, true);
  assert.equal(step2.drone.id, 'UAV-BOX-02');
  assert.equal(step2.drone.targetSensorId, 'SEN-02');
  assert.equal(step2.drone.phase, 'LAUNCHING');
  assert.equal(step2.drone.c2Link, 'NTN_QOD_PRIORITY');
  assert.equal(step2.drone.qodLatencyMs, 85);
  assert.equal(step2.edgeNode.status, 'ANALYZING_FOOTAGE');
  assert.equal(step2.edgeNode.payloadSizeKb, 38);
  assert.ok(step2.edgeNode.confidencePct > 90);
  assert.equal(step2.verificationOutcome, 'PENDING_REVIEW');

  const retLog = step2.logs.find((l) => l.apiName === 'Beta Location Retrieval API');
  const edgeDiscLog = step2.logs.find((l) => l.apiName === 'Simple Edge Discovery API');
  const edgeAppLog = step2.logs.find((l) => l.apiName === 'Edge Application Management API');
  const qodLog = step2.logs.find((l) => l.apiName === 'Quality on Demand (QoD) API');
  assert.ok(
    retLog &&
      retLog.endpoint === '/location-retrieval/retrieve' &&
      'networkAccessIdentifier' in (retLog.requestPayload.device as Record<string, unknown>)
  );
  assert.ok(
    edgeDiscLog &&
      edgeDiscLog.method === 'GET' &&
      edgeDiscLog.endpoint === '/simple-edge-discovery/v1/edge-cloud-zones?filter=closest'
  );
  assert.ok(
    edgeAppLog &&
      edgeAppLog.method === 'POST' &&
      edgeAppLog.endpoint === '/edge-application-management/v1/appinstances' &&
      edgeAppLog.requestPayload.edgeCloudZoneId === 'edge-zone-riverina-02'
  );
  assert.ok(qodLog && qodLog.endpoint === '/quality-on-demand/v1/sessions');
  assert.ok(!step2.logs.some((l) => l.apiName.toLowerCase().includes('handover')));
});

test('advanceDroneFlight moves drone to target coordinates and reaches ON_STATION', () => {
  const step2 = triggerCanopyBlockageAndDrone(createInitialSimulationState('bushfire'));
  const enRoute = advanceDroneFlight(step2, 0.45);
  assert.equal(enRoute.drone.phase, 'EN_ROUTE');
  assert.equal(enRoute.edgeNode.status, 'ANALYZING_FOOTAGE');
  assert.ok(enRoute.drone.progress > 0.4 && enRoute.drone.progress < 1);

  const arrived = advanceDroneFlight(enRoute, 0.6);
  assert.equal(arrived.drone.phase, 'ON_STATION');
  assert.equal(arrived.drone.progress, 1);
  assert.equal(arrived.edgeNode.status, 'PROOF_READY');
  const target = arrived.sensors.find((s) => s.id === 'SEN-02')!;
  assert.equal(arrived.drone.currentPosition.x, target.position.x);
  assert.equal(arrived.drone.currentPosition.y, target.position.y);
  assert.equal(target.status, 'DRONE_VERIFIED');
});

test('resolveDroneVerification + startDroneReturn + advanceDroneFlight fly drone back to box for both confirm and intact outcomes', () => {
  const arrived = advanceDroneFlight(
    triggerCanopyBlockageAndDrone(createInitialSimulationState('cyclone')),
    1
  );

  // Confirm damage -> stays ON_STATION while popup is open, then returns to box on popup close
  const confirmed = resolveDroneVerification(arrived, 'CONFIRMED_HAZARD');
  assert.equal(confirmed.verificationOutcome, 'CONFIRMED_HAZARD');
  assert.equal(confirmed.drone.phase, 'ON_STATION');

  const returningConfirmed = startDroneReturn(confirmed);
  assert.equal(returningConfirmed.drone.phase, 'RETURNING');
  assert.equal(returningConfirmed.drone.progress, 1);

  const midReturn = advanceDroneFlight(returningConfirmed, 0.45);
  assert.equal(midReturn.drone.phase, 'RETURNING');
  assert.equal(midReturn.drone.progress, 0.55);

  const dockedConfirmed = advanceDroneFlight(midReturn, 0.6);
  assert.equal(dockedConfirmed.drone.phase, 'STANDBY');
  assert.equal(dockedConfirmed.drone.progress, 0);
  assert.equal(dockedConfirmed.drone.currentPosition.x, dockedConfirmed.drone.homePosition.x);
  assert.equal(dockedConfirmed.drone.currentPosition.y, dockedConfirmed.drone.homePosition.y);
  assert.equal(dockedConfirmed.edgeNode.status, 'STANDBY');
  assert.ok(
    dockedConfirmed.logs.some(
      (l) => l.apiName === 'Quality on Demand (QoD) API' && l.method === 'DELETE' && l.statusCode === 204
    )
  );
  assert.ok(
    dockedConfirmed.logs.some(
      (l) =>
        l.apiName === 'Edge Application Management API' &&
        l.method === 'DELETE' &&
        l.endpoint === '/edge-application-management/v1/appinstances/inst-townsville-infra-03'
    )
  );

  // Intact / false alarm -> also returns smoothly back to box on close
  const dismissed = resolveDroneVerification(arrived, 'FALSE_ALARM');
  assert.equal(dismissed.verificationOutcome, 'FALSE_ALARM');
  const returningDismissed = startDroneReturn(dismissed);
  assert.equal(returningDismissed.drone.phase, 'RETURNING');
  const dockedDismissed = advanceDroneFlight(returningDismissed, 1);
  assert.equal(dockedDismissed.drone.phase, 'STANDBY');
  assert.equal(dockedDismissed.drone.progress, 0);
});

test('ignores repeated outage or launch events and only records one decision after arrival', () => {
  const baseline = createInitialSimulationState('bushfire');
  const outage = triggerSpikeAndTowerOutage(baseline);
  const launch = triggerCanopyBlockageAndDrone(outage);

  assert.equal(triggerSpikeAndTowerOutage(outage), outage);
  assert.equal(triggerSpikeAndTowerOutage(launch), launch);
  assert.equal(triggerCanopyBlockageAndDrone(launch), launch);
  assert.equal(resolveDroneVerification(launch, 'CONFIRMED_HAZARD'), launch);
  const enRoute = advanceDroneFlight(launch, 0.25);
  assert.equal(resolveDroneVerification(enRoute, 'FALSE_ALARM'), enRoute);

  const arrived = advanceDroneFlight(enRoute, 1);
  const confirmed = resolveDroneVerification(arrived, 'CONFIRMED_HAZARD');
  assert.equal(confirmed.verificationOutcome, 'CONFIRMED_HAZARD');
  assert.equal(confirmed.logs.length, arrived.logs.length + 1);
  assert.equal(resolveDroneVerification(confirmed, 'FALSE_ALARM'), confirmed);
});

test('geodesic math and hazard mode switch always reset back to Step 01', () => {
  const initial = createInitialSimulationState('bushfire');
  const dist = calculateHaversineDistanceMeters(
    initial.drone.homePosition,
    initial.sensors[1].position
  );
  assert.ok(dist > 4000 && dist < 7000);

  const mid = interpolateGeoPoint(initial.drone.homePosition, initial.sensors[1].position, 0.5);
  assert.equal(mid.x, 537.5);

  const tier3Bushfire = triggerCanopyBlockageAndDrone(triggerSpikeAndTowerOutage(initial));
  assert.equal(tier3Bushfire.stepIndex, 2);

  const switchedToFlood = switchHazardType(tier3Bushfire, 'flood');
  assert.equal(switchedToFlood.hazardType, 'flood');
  assert.equal(switchedToFlood.stepIndex, 0);
  assert.equal(switchedToFlood.tier, 1);
  assert.equal(switchedToFlood.towerOutageActive, false);
  assert.equal(switchedToFlood.drone.phase, 'STANDBY');
  assert.ok(switchedToFlood.sensors.every((s) => s.link === 'TERRESTRIAL_5G'));
});
