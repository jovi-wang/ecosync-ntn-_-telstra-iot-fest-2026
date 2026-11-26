import type {
  ApiLogEntry,
  GeoPoint,
  HazardType,
  SensorNode,
  SimulationState,
} from '../types/ecosync';

export function createInitialSimulationState(hazardType: HazardType = 'bushfire'): SimulationState {
  if (hazardType === 'flood') {
    const floodSensors: SensorNode[] = [
      {
        id: 'SEN-01',
        name: 'Upstream Weir Gauge',
        hardwareKind: 'WEIR_GAUGE',
        position: { x: 215, y: 190, lat: -35.1185, lng: 147.3260 },
        geofenceRadiusM: 50,
        geofenceVerified: true,
        link: 'TERRESTRIAL_5G',
        signalDbm: -74,
        batteryPct: 92,
        temperatureC: 19.4,
        smokePpm: 8,
        windKmh: 18,
        waterLevelM: 1.6,
        rainMmHr: 6,
        surgeCmMin: 2,
        gridVoltageV: 240,
        infraDamageCheck: 'NOMINAL',
        status: 'NOMINAL',
      },
      {
        id: 'SEN-02',
        name: 'Stormwater Culvert Basin',
        hardwareKind: 'CULVERT_RADAR',
        position: { x: 715, y: 245, lat: -35.1294, lng: 147.3624 },
        geofenceRadiusM: 50,
        geofenceVerified: true,
        link: 'TERRESTRIAL_5G',
        signalDbm: -76,
        batteryPct: 88,
        temperatureC: 19.8,
        smokePpm: 9,
        windKmh: 21,
        waterLevelM: 1.8,
        rainMmHr: 8,
        surgeCmMin: 3,
        gridVoltageV: 240,
        infraDamageCheck: 'NOMINAL',
        status: 'NOMINAL',
      },
      {
        id: 'SEN-03',
        name: 'South Levee Spillway',
        hardwareKind: 'RAIN_BUOY',
        position: { x: 1055, y: 405, lat: -35.1518, lng: 147.3865 },
        geofenceRadiusM: 50,
        geofenceVerified: true,
        link: 'TERRESTRIAL_5G',
        signalDbm: -79,
        batteryPct: 95,
        temperatureC: 19.1,
        smokePpm: 7,
        windKmh: 19,
        waterLevelM: 1.5,
        rainMmHr: 5,
        surgeCmMin: 1,
        gridVoltageV: 240,
        infraDamageCheck: 'NOMINAL',
        status: 'NOMINAL',
      },
    ];

    const floodDroneHome: GeoPoint = {
      x: 1110,
      y: 155,
      lat: -35.1140,
      lng: 147.3812,
    };

    return {
      hazardType: 'flood',
      regionCode: 'NSW-RIVERINA-09',
      regionTitle: 'Riverina Stormwater & Floodplain Basin',
      regionBounds: '35.10°S – 35.16°S, 147.32°E – 147.39°E · Scale 2.2 km',
      tier: 1,
      towerOutageActive: false,
      powerOutageActive: false,
      canopyBlockageActive: false,
      targetSensorId: 'SEN-02',
      sensors: floodSensors,
      tower: {
        id: 'TWR-RIV-09',
        name: 'Telstra Riverina Levee 5G/LTE-M',
        position: { x: 470, y: 365, lat: -35.1468, lng: 147.3478 },
        coverageRadiusPx: 335,
        operational: true,
      },
      secondaryTower: {
        id: 'TWR-RIV-09B',
        name: 'Telstra East Levee 5G Small Cell',
        position: { x: 965, y: 325, lat: -35.1435, lng: 147.3818 },
        coverageRadiusPx: 140,
        operational: true,
      },
      drone: {
        id: 'UAV-BOX-02',
        stationName: 'Floodplain Depot Drone-in-a-Box',
        homePosition: floodDroneHome,
        currentPosition: { ...floodDroneHome },
        targetSensorId: null,
        phase: 'STANDBY',
        progress: 0,
        c2Link: 'IDLE',
        qodLatencyMs: 0,
        batteryPct: 97,
        altitudeM: 0,
      },
      edgeNode: {
        id: 'EDGE-AI-02',
        name: 'Riverina MEC Edge-AI Compute',
        position: { x: 955, y: 96, lat: -35.1078, lng: 147.3745 },
        status: 'STANDBY',
        model: 'Hydro-Breach Vision v2',
        payloadSizeKb: 0,
        confidencePct: 0,
      },
      logs: [
        {
          id: 'log-init-flood-net',
          timestamp: '17:12:00',
          apiName: 'Network Availability API',
          method: 'GET',
          endpoint: '/network-availability/v1/status?suburb=Wagga+Wagga&postcode=2650&state=NSW',
          statusCode: 200,
          stage: 'SIGNAL',
          summary:
            'TWR-RIV-09 & TWR-RIV-09B operational. 3/3 hydrological sensors (SEN-01, SEN-02, SEN-03) on Terrestrial 4G/5G.',
          requestPayload: {
            queryParams: { suburb: 'Wagga Wagga', postcode: '2650', state: 'NSW' },
          },
          responsePayload: {
            suburb: 'Wagga Wagga',
            postcode: '2650',
            state: 'NSW',
            cellSiteId: 'TWR-RIV-09',
            operationalStatus: 'AVAILABLE',
            activeRat: ['5G_SA', 'LTE_M'],
            publicTrafficLoadPct: 28,
          },
        },
        {
          id: 'log-init-flood-sub',
          timestamp: '17:11:50',
          apiName: 'IoT Loss of Connectivity API',
          method: 'POST',
          endpoint: '/subscriptions',
          statusCode: 201,
          stage: 'SIGNAL',
          summary:
            'Pre-registered Loss of Connectivity webhook subscription for SEN-01..SEN-03 to receive near real-time disconnect callbacks.',
          requestPayload: {
            protocol: 'HTTP',
            sink: 'https://api.ecosync-ntn.au/callbacks/telstra/loss-of-connectivity',
            types: ['org.camara.device-reachability-status.v0.connectivity-disconnected'],
            config: {
              subscriptionDetail: {
                device: { networkAccessIdentifier: 'sen-02@nsw-riverina-09.iot.telstra.com' },
              },
            },
          },
          responsePayload: {
            subscriptionId: 'sub-loc-riverina-02',
            status: 'ACTIVE',
          },
        },
      ],
      verificationOutcome: 'NONE',
      falseAlarmProbabilityPct: 5,
      agenticRationale:
        'All 3 Riverina hydrological sensors are reporting nominal river height, rainfall, and culvert surge telemetry over Telstra Tier 1 terrestrial 4G/5G.',
      stepIndex: 0,
    };
  }

  if (hazardType === 'cyclone') {
    const cycloneSensors: SensorNode[] = [
      {
        id: 'SEN-01',
        name: 'Strand Coastal Anemometer',
        hardwareKind: 'ANEMOMETER_METRO',
        position: { x: 245, y: 175, lat: -19.2542, lng: 146.8145 },
        geofenceRadiusM: 50,
        geofenceVerified: true,
        link: 'TERRESTRIAL_5G',
        signalDbm: -72,
        batteryPct: 95,
        temperatureC: 27.5,
        smokePpm: 11,
        windKmh: 44,
        waterLevelM: 0.9,
        rainMmHr: 12,
        surgeCmMin: 1,
        gridVoltageV: 240,
        infraDamageCheck: 'NOMINAL',
        status: 'NOMINAL',
      },
      {
        id: 'SEN-02',
        name: 'CBD Telecoms & Grid Watch',
        hardwareKind: 'CELL_INFRA_CAM',
        position: { x: 645, y: 265, lat: -19.2598, lng: 146.8240 },
        geofenceRadiusM: 50,
        geofenceVerified: true,
        link: 'TERRESTRIAL_5G',
        signalDbm: -69,
        batteryPct: 96,
        temperatureC: 27.9,
        smokePpm: 10,
        windKmh: 48,
        waterLevelM: 0.8,
        rainMmHr: 14,
        surgeCmMin: 1,
        gridVoltageV: 240,
        infraDamageCheck: 'NOMINAL',
        status: 'NOMINAL',
      },
      {
        id: 'SEN-03',
        name: 'Flinders Substation Sensor',
        hardwareKind: 'POWER_GRID',
        position: { x: 1020, y: 395, lat: -19.2664, lng: 146.8348 },
        geofenceRadiusM: 50,
        geofenceVerified: true,
        link: 'TERRESTRIAL_5G',
        signalDbm: -75,
        batteryPct: 93,
        temperatureC: 28.2,
        smokePpm: 9,
        windKmh: 41,
        waterLevelM: 0.7,
        rainMmHr: 11,
        surgeCmMin: 1,
        gridVoltageV: 240,
        infraDamageCheck: 'NOMINAL',
        status: 'NOMINAL',
      },
    ];

    const cycloneDroneHome: GeoPoint = {
      x: 985,
      y: 150,
      lat: -19.2512,
      lng: 146.8342,
    };

    return {
      hazardType: 'cyclone',
      regionCode: 'QLD-METRO-07',
      regionTitle: 'Townsville Coastal Metro & CBD Power Grid',
      regionBounds: '19.25°S – 19.27°S, 146.81°E – 146.84°E · Scale 1.8 km',
      tier: 1,
      towerOutageActive: false,
      powerOutageActive: false,
      canopyBlockageActive: false,
      targetSensorId: 'SEN-02',
      sensors: cycloneSensors,
      tower: {
        id: 'TWR-METRO-07',
        name: 'Telstra CBD Rooftop 5G Macro',
        position: { x: 455, y: 325, lat: -19.2615, lng: 146.8192 },
        coverageRadiusPx: 315,
        operational: true,
      },
      secondaryTower: {
        id: 'TWR-METRO-07B',
        name: 'Telstra Harbor 5G Small Cell',
        position: { x: 915, y: 330, lat: -19.2618, lng: 146.8318 },
        coverageRadiusPx: 135,
        operational: true,
      },
      drone: {
        id: 'UAV-BOX-03',
        stationName: 'Metro Rooftop Drone-in-a-Box',
        homePosition: cycloneDroneHome,
        currentPosition: { ...cycloneDroneHome },
        targetSensorId: null,
        phase: 'STANDBY',
        progress: 0,
        c2Link: 'IDLE',
        qodLatencyMs: 0,
        batteryPct: 98,
        altitudeM: 0,
      },
      edgeNode: {
        id: 'EDGE-AI-03',
        name: 'Townsville Fiber-Linked MEC Edge-AI',
        position: { x: 1180, y: 145, lat: -19.2508, lng: 146.8415 },
        status: 'STANDBY',
        model: 'Infra-Damage Vision v4',
        payloadSizeKb: 0,
        confidencePct: 0,
      },
      logs: [
        {
          id: 'log-init-cyclone-net',
          timestamp: '17:12:00',
          apiName: 'Network Availability API',
          method: 'GET',
          endpoint: '/network-availability/v1/status?suburb=Townsville&postcode=4810&state=QLD',
          statusCode: 200,
          stage: 'SIGNAL',
          summary:
            'TWR-METRO-07 & TWR-METRO-07B operational on 240V CBD grid. 3/3 metro infrastructure sensors on Terrestrial 4G/5G.',
          requestPayload: {
            queryParams: { suburb: 'Townsville', postcode: '4810', state: 'QLD' },
          },
          responsePayload: {
            suburb: 'Townsville',
            postcode: '4810',
            state: 'QLD',
            cellSiteId: 'TWR-METRO-07',
            operationalStatus: 'AVAILABLE',
            mainsPowerStatus: 'GRID_240V_OK',
            activeRat: ['5G_SA', 'LTE_M'],
          },
        },
        {
          id: 'log-init-cyclone-sub',
          timestamp: '17:11:50',
          apiName: 'IoT Loss of Connectivity API',
          method: 'POST',
          endpoint: '/subscriptions',
          statusCode: 201,
          stage: 'SIGNAL',
          summary:
            'Pre-registered Loss of Connectivity webhook subscription for SEN-01..SEN-03 to receive near real-time disconnect callbacks.',
          requestPayload: {
            protocol: 'HTTP',
            sink: 'https://api.ecosync-ntn.au/callbacks/telstra/loss-of-connectivity',
            types: ['org.camara.device-reachability-status.v0.connectivity-disconnected'],
            config: {
              subscriptionDetail: {
                device: { networkAccessIdentifier: 'sen-02@qld-metro-07.iot.telstra.com' },
              },
            },
          },
          responsePayload: {
            subscriptionId: 'sub-loc-townsville-02',
            status: 'ACTIVE',
          },
        },
      ],
      verificationOutcome: 'NONE',
      falseAlarmProbabilityPct: 5,
      agenticRationale:
        'Townsville CBD mains grid (240V) and Telstra 5G towers are healthy. All 3 metropolitan cyclone & infrastructure watch sensors are nominal.',
      stepIndex: 0,
    };
  }

  // Bushfire Mode: Gippsland Alpine Timberline Corridor, VIC
  const fireSensors: SensorNode[] = [
    {
      id: 'SEN-01',
      name: 'Upper Ridge Station',
      hardwareKind: 'WIND_MAST',
      position: { x: 350, y: 140, lat: -37.7124, lng: 148.4420 },
      geofenceRadiusM: 50,
      geofenceVerified: true,
      link: 'TERRESTRIAL_5G',
      signalDbm: -75,
      batteryPct: 94,
      temperatureC: 24.1,
      smokePpm: 18,
      windKmh: 16,
      waterLevelM: 1.2,
      rainMmHr: 0,
      surgeCmMin: 0,
      gridVoltageV: 240,
      infraDamageCheck: 'NOMINAL',
      status: 'NOMINAL',
    },
    {
      id: 'SEN-02',
      name: 'Snowy Basin Gateway',
      hardwareKind: 'THERMAL_CAM',
      position: { x: 910, y: 345, lat: -37.7385, lng: 148.4692 },
      geofenceRadiusM: 50,
      geofenceVerified: true,
      link: 'TERRESTRIAL_5G',
      signalDbm: -78,
      batteryPct: 89,
      temperatureC: 25.4,
      smokePpm: 22,
      windKmh: 19,
      waterLevelM: 1.4,
      rainMmHr: 0,
      surgeCmMin: 0,
      gridVoltageV: 240,
      infraDamageCheck: 'NOMINAL',
      status: 'NOMINAL',
    },
    {
      id: 'SEN-03',
      name: 'Timberline Relay Node',
      hardwareKind: 'MESH_REPEATER',
      position: { x: 380, y: 415, lat: -37.7520, lng: 148.4215 },
      geofenceRadiusM: 50,
      geofenceVerified: true,
      link: 'TERRESTRIAL_5G',
      signalDbm: -80,
      batteryPct: 91,
      temperatureC: 23.8,
      smokePpm: 15,
      windKmh: 14,
      waterLevelM: 1.1,
      rainMmHr: 0,
      surgeCmMin: 0,
      gridVoltageV: 240,
      infraDamageCheck: 'NOMINAL',
      status: 'NOMINAL',
    },
  ];

  const fireDroneHome: GeoPoint = {
    x: 165,
    y: 285,
    lat: -37.7310,
    lng: 148.4112,
  };

  return {
    hazardType: 'bushfire',
    regionCode: 'VIC-GIPPS-04',
    regionTitle: 'East Gippsland Alpine Forest & Timberline',
    regionBounds: '37.71°S – 37.76°S, 148.41°E – 148.47°E · Scale 1.5 km',
    tier: 1,
    towerOutageActive: false,
    powerOutageActive: false,
    canopyBlockageActive: false,
    targetSensorId: 'SEN-02',
    sensors: fireSensors,
    tower: {
      id: 'TWR-GIPPS-04',
      name: 'Telstra Regional Macro 5G/LTE-M',
      position: { x: 615, y: 225, lat: -37.7248, lng: 148.4581 },
      coverageRadiusPx: 335,
      operational: true,
    },
    drone: {
      id: 'UAV-BOX-01',
      stationName: 'Solar Drone-in-a-Box Alpha',
      homePosition: fireDroneHome,
      currentPosition: { ...fireDroneHome },
      targetSensorId: null,
      phase: 'STANDBY',
      progress: 0,
      c2Link: 'IDLE',
      qodLatencyMs: 0,
      batteryPct: 98,
      altitudeM: 0,
    },
    edgeNode: {
      id: 'EDGE-AI-01',
      name: 'Gippsland MEC Edge-AI Compute',
      position: { x: 120, y: 425, lat: -37.7525, lng: 148.4080 },
      status: 'STANDBY',
      model: 'FLIR Flame-Vision v3',
      payloadSizeKb: 0,
      confidencePct: 0,
    },
    logs: [
      {
        id: 'log-init-fire-net',
        timestamp: '17:12:00',
        apiName: 'Network Availability API',
        method: 'GET',
        endpoint: '/network-availability/v1/status?suburb=Orbost&postcode=3888&state=VIC',
        statusCode: 200,
        stage: 'SIGNAL',
        summary: 'TWR-GIPPS-04 operational. 3/3 forest gateways on Terrestrial 4G/5G.',
        requestPayload: {
          queryParams: { suburb: 'Orbost', postcode: '3888', state: 'VIC' },
        },
        responsePayload: {
          suburb: 'Orbost',
          postcode: '3888',
          state: 'VIC',
          cellSiteId: 'TWR-GIPPS-04',
          operationalStatus: 'AVAILABLE',
          activeRat: ['5G_SA', 'LTE_M'],
          publicTrafficLoadPct: 24,
        },
      },
      {
        id: 'log-init-fire-sub',
        timestamp: '17:11:50',
        apiName: 'IoT Loss of Connectivity API',
        method: 'POST',
        endpoint: '/subscriptions',
        statusCode: 201,
        stage: 'SIGNAL',
        summary:
          'Pre-registered Loss of Connectivity webhook subscription for SEN-01..SEN-03 to receive near real-time disconnect callbacks.',
        requestPayload: {
          protocol: 'HTTP',
          sink: 'https://api.ecosync-ntn.au/callbacks/telstra/loss-of-connectivity',
          types: ['org.camara.device-reachability-status.v0.connectivity-disconnected'],
          config: {
            subscriptionDetail: {
              device: { networkAccessIdentifier: 'sen-02@vic-gipps-04.iot.telstra.com' },
            },
          },
        },
        responsePayload: {
          subscriptionId: 'sub-loc-gippsland-02',
          status: 'ACTIVE',
        },
      },
    ],
    verificationOutcome: 'NONE',
    falseAlarmProbabilityPct: 4,
    agenticRationale:
      'All 3 Gippsland forest gateways are reporting nominal smoke, temperature, and wind telemetry over Telstra Tier 1 terrestrial 4G/5G connectivity.',
    stepIndex: 0,
  };
}

export function interpolateGeoPoint(from: GeoPoint, to: GeoPoint, t: number): GeoPoint {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    x: Number((from.x + (to.x - from.x) * clamped).toFixed(1)),
    y: Number((from.y + (to.y - from.y) * clamped).toFixed(1)),
    lat: Number((from.lat + (to.lat - from.lat) * clamped).toFixed(4)),
    lng: Number((from.lng + (to.lng - from.lng) * clamped).toFixed(4)),
  };
}

export function calculateHaversineDistanceMeters(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

export function triggerSpikeAndTowerOutage(state: SimulationState): SimulationState {
  if (state.towerOutageActive) return state;

  const targetId = state.targetSensorId;
  const degradedCellularId = state.sensors[0]?.id;
  const secondaryLostId = state.sensors[2]?.id;
  const isFire = state.hazardType === 'bushfire';
  const isFlood = state.hazardType === 'flood';
  const isCyclone = state.hazardType === 'cyclone';

  const updatedSensors = state.sensors.map((sensor) => {
    if (sensor.id === targetId) {
      return {
        ...sensor,
        link: 'NTN_ORBITAL' as const,
        signalDbm: -88,
        status: 'NTN_ACTIVE' as const,
        geofenceVerified: true,
        temperatureC: isFire ? 78.6 : isFlood ? 21.3 : 26.8,
        smokePpm: isFire ? 485 : 14,
        windKmh: isFire ? 54 : isFlood ? 46 : 168,
        waterLevelM: isFire ? 1.4 : isFlood ? 5.4 : 2.3,
        rainMmHr: isFire ? 0 : isFlood ? 92 : 118,
        surgeCmMin: isFlood ? 22 : isCyclone ? 8 : 0,
        gridVoltageV: isCyclone ? 0 : sensor.gridVoltageV,
        infraDamageCheck: isCyclone ? ('CHECKING' as const) : ('NOMINAL' as const),
      };
    }
    if (sensor.id === secondaryLostId) {
      return {
        ...sensor,
        link: 'CELLULAR_LOST' as const,
        signalDbm: -135,
        status: 'OFFLINE_CELLULAR' as const,
        windKmh: isCyclone ? 156 : sensor.windKmh,
        rainMmHr: isFlood ? 84 : isCyclone ? 110 : sensor.rainMmHr,
        gridVoltageV: isCyclone ? 0 : sensor.gridVoltageV,
        infraDamageCheck: isCyclone ? ('CHECKING' as const) : ('NOMINAL' as const),
      };
    }
    if (sensor.id === degradedCellularId) {
      return {
        ...sensor,
        link: 'DEGRADED_5G' as const,
        signalDbm: -119,
        status: 'OFFLINE_CELLULAR' as const,
        windKmh: isFire ? 42 : isFlood ? 39 : 148,
        rainMmHr: isFlood ? 76 : isCyclone ? 105 : sensor.rainMmHr,
        gridVoltageV: isCyclone ? 0 : sensor.gridVoltageV,
        infraDamageCheck: isCyclone ? ('CHECKING' as const) : ('NOMINAL' as const),
      };
    }
    return sensor;
  });

  const targetSensor = updatedSensors.find((s) => s.id === targetId)!;
  const deviceNai = isFire
    ? 'sen-02@vic-gipps-04.iot.telstra.com'
    : isFlood
      ? 'sen-02@nsw-riverina-09.iot.telstra.com'
      : 'sen-02@qld-metro-07.iot.telstra.com';
  const deviceIp = isFire ? '203.42.88.102' : isFlood ? '203.42.92.102' : '203.42.96.102';
  const netStatusQuery = isFire
    ? 'suburb=Orbost&postcode=3888&state=VIC'
    : isFlood
      ? 'suburb=Wagga+Wagga&postcode=2650&state=NSW'
      : 'suburb=Townsville&postcode=4810&state=QLD';
  const locSubId = isFire
    ? 'sub-loc-gippsland-02'
    : isFlood
      ? 'sub-loc-riverina-02'
      : 'sub-loc-townsville-02';

  const newLogs: ApiLogEntry[] = [
    {
      id: `log-loc-${Date.now()}-1`,
      timestamp: '17:12:41',
      apiName: 'IoT Loss of Connectivity API',
      method: 'WEBHOOK',
      endpoint: '/callbacks/telstra/loss-of-connectivity (via POST /subscriptions)',
      statusCode: 200,
      stage: 'SIGNAL',
      summary: isCyclone
        ? `Push callback received (${locSubId}): ${targetId} & ${secondaryLostId} disconnected during CBD blackout; ${degradedCellularId} degraded (-119 dBm).`
        : `Push callback received (${locSubId}): ${targetId} terrestrial 4G/5G dropped; ${degradedCellularId} degraded to unusable weak signal (-119 dBm).`,
      requestPayload: {
        subscriptionId: locSubId,
        type: 'org.camara.device-reachability-status.v0.connectivity-disconnected',
        device: { networkAccessIdentifier: deviceNai },
      },
      responsePayload: {
        deviceId: targetId,
        connectivityStatus: 'NOT_CONNECTED',
        disconnectionCode: isCyclone ? 'EPS_DETACH_POWER_GRID_BLACKOUT' : 'RADIO_LINK_FAILURE_EUTRAN_LOSS',
        disconnectionReason: isCyclone ? 'POWER_GRID_BLACKOUT_RADIO_LOSS' : 'RADIO_LINK_FAILURE',
        lastCellId: state.tower.id,
      },
    },
    {
      id: `log-net-${Date.now()}-2`,
      timestamp: '17:12:42',
      apiName: 'Network Availability API',
      method: 'GET',
      endpoint: `/network-availability/v1/status?${netStatusQuery}`,
      statusCode: 200,
      stage: 'INSIGHT',
      summary: isCyclone
        ? `Confirmed ${state.tower.id} & ${state.secondaryTower?.id} stopped (0V metro blackout). Sensor polling whether tower hardware is physically damaged.`
        : state.secondaryTower
          ? `Confirmed ${state.tower.id} & ${state.secondaryTower.id} outage. Sensor hardware is alive.`
          : `Confirmed ${state.tower.id} regional tower outage. Sensor hardware is alive.`,
      requestPayload: {
        queryParams: isFire
          ? { suburb: 'Orbost', postcode: '3888', state: 'VIC' }
          : isFlood
            ? { suburb: 'Wagga Wagga', postcode: '2650', state: 'NSW' }
            : { suburb: 'Townsville', postcode: '4810', state: 'QLD' },
      },
      responsePayload: {
        cellSiteId: state.tower.id,
        operationalStatus: 'OUTAGE_CRITICAL',
        outageScope: isCyclone ? 'METRO_GRID_BLACKOUT' : 'REGIONAL_SECTOR',
        diagnosis: isCyclone
          ? 'TOWER_STOPPED_PHYSICAL_DAMAGE_CHECK_REQUIRED'
          : 'INFRASTRUCTURE_BLACKOUT_NOT_DEVICE_FAULT',
      },
    },
    {
      id: `log-ver-${Date.now()}-3`,
      timestamp: '17:12:43',
      apiName: 'Beta Location Verification API',
      method: 'POST',
      endpoint: '/location-verification/verify',
      statusCode: 200,
      stage: 'INSIGHT',
      summary: isCyclone
        ? `CAMARA v3.0.0 geofence verified (${targetSensor.geofenceRadiusM}m radius) despite 0V CBD blackout.`
        : `CAMARA v3.0.0 geofence verified (${targetSensor.geofenceRadiusM}m radius). No drift or GPS spoofing.`,
      requestPayload: {
        device: {
          networkAccessIdentifier: deviceNai,
          ipv4Address: { publicAddress: deviceIp },
        },
        area: {
          areaType: 'CIRCLE',
          center: {
            latitude: targetSensor.position.lat,
            longitude: targetSensor.position.lng,
          },
          radius: targetSensor.geofenceRadiusM,
        },
        maxAge: 60,
      },
      responsePayload: {
        verificationResult: 'TRUE',
        matchRate: 99,
        lastLocationTime: '2026-11-17T17:12:42+11:00',
      },
    },
    {
      id: `log-ntn-${Date.now()}-4`,
      timestamp: '17:12:44',
      apiName: 'Satellite / NTN Messaging API',
      method: 'POST',
      endpoint: '/ntn-connectivity/v1/messages',
      statusCode: 202,
      stage: 'DECISION',
      summary: isCyclone
        ? `Tier 2 Orbital Handover active. ${targetId} transmitting 0V grid blackout & infrastructure health probe via 3GPP LEO NTN.`
        : `Tier 2 Orbital Handover active. ${targetId} emergency telemetry routed via 3GPP LEO NTN link.`,
      requestPayload: {
        device: { networkAccessIdentifier: deviceNai },
        bearer: '3GPP_REL17_LEO_NTN',
        priority: 'PUBLIC_SAFETY_CRITICAL',
        payload: isFire
          ? { smokePpm: 485, tempC: 78.6 }
          : isFlood
            ? { waterLevelM: 5.4, rateCmPerMin: 22 }
            : { windKmh: 168, gridVoltageV: 0, infraDamageCheck: 'CHECKING' },
      },
      responsePayload: {
        relayStatus: 'ORBITAL_HANDSHAKE_ESTABLISHED',
        satelliteConstellation: 'LEO-NTN-AU-07',
        latencyMs: 640,
      },
    },
  ];

  return {
    ...state,
    tier: 2,
    towerOutageActive: true,
    powerOutageActive: isCyclone,
    canopyBlockageActive: false,
    sensors: updatedSensors,
    tower: {
      ...state.tower,
      operational: false,
    },
    secondaryTower: state.secondaryTower
      ? {
          ...state.secondaryTower,
          operational: false,
        }
      : undefined,
    logs: [...newLogs, ...state.logs],
    falseAlarmProbabilityPct: 38,
    agenticRationale: isCyclone
      ? `CBD power blackout knocked out ${state.tower.id} & ${state.secondaryTower?.id}; ${degradedCellularId} degraded to unusable weak 4G/5G. ${targetId} switched to LEO-NTN to query grid voltage (0V) and check whether cell infrastructure sustained storm damage.`
      : `Loss of Connectivity + Network Availability APIs confirm ${
          state.secondaryTower ? `${state.tower.id} & ${state.secondaryTower.id} are` : `${state.tower.id} is`
        } down. ${degradedCellularId} dropped to degraded unusable 4G/5G; ${targetId} verified stationary and escalated to Tier 2 Satellite/NTN.`,
    stepIndex: 1,
  };
}

export function triggerCanopyBlockageAndDrone(state: SimulationState): SimulationState {
  if (state.tier === 3) return state;

  const baseState = state.towerOutageActive ? state : triggerSpikeAndTowerOutage(state);
  const targetSensor = baseState.sensors.find((s) => s.id === baseState.targetSensorId)!;
  const isFire = baseState.hazardType === 'bushfire';
  const isFlood = baseState.hazardType === 'flood';
  const isCyclone = baseState.hazardType === 'cyclone';
  const deviceNai = isFire
    ? 'sen-02@vic-gipps-04.iot.telstra.com'
    : isFlood
      ? 'sen-02@nsw-riverina-09.iot.telstra.com'
      : 'sen-02@qld-metro-07.iot.telstra.com';
  const deviceIp = isFire ? '203.42.88.102' : isFlood ? '203.42.92.102' : '203.42.96.102';

  const updatedSensors = baseState.sensors.map((sensor) =>
    sensor.id === baseState.targetSensorId
      ? {
          ...sensor,
          link: 'NTN_BLOCKED' as const,
        }
      : sensor
  );

  const edgeZoneId = isFire
    ? 'edge-zone-gippsland-01'
    : isFlood
      ? 'edge-zone-riverina-02'
      : 'edge-zone-townsville-03';
  const edgeAppId = isFire
    ? 'flir-flame-vision-v3'
    : isFlood
      ? 'hydro-breach-vision-v2'
      : 'infra-damage-vision-v4';
  const edgeAppInstanceId = isFire
    ? 'inst-gipps-flame-01'
    : isFlood
      ? 'inst-riverina-hydro-02'
      : 'inst-townsville-infra-03';

  const newLogs: ApiLogEntry[] = [
    {
      id: `log-ntn-fail-${Date.now()}-1`,
      timestamp: '17:13:05',
      apiName: 'Satellite / NTN Messaging API',
      method: 'POST',
      endpoint: '/ntn-connectivity/v1/messages',
      statusCode: 504,
      stage: 'DECISION',
      summary: isFire
        ? 'Heavy smoke/canopy attenuation degraded ground NTN uplink (SNR -14 dB). Escalating to Tier 3.'
        : isFlood
          ? 'Severe storm cloudburst & culvert occlusion degraded ground NTN uplink (SNR -14 dB). Escalating to Tier 3.'
          : 'Cyclone eyewall rainband occluded ground NTN uplink (SNR -14 dB). Launching UAV to inspect damaged cell infrastructure.',
      requestPayload: {
        device: { networkAccessIdentifier: deviceNai },
        bearer: '3GPP_REL17_LEO_NTN',
      },
      responsePayload: {
        relayStatus: 'NTN_SIGNAL_OCCLUDED',
        reason: isFire
          ? 'DENSE_SMOKE_CANOPY_ATTENUATION'
          : isFlood
            ? 'STORMWATER_CULVERT_RAIN_FADE'
            : 'CYCLONE_EYEWALL_RAIN_FADE_INFRA_AUDIT',
        escalateTier: 3,
      },
    },
    {
      id: `log-ret-${Date.now()}-2`,
      timestamp: '17:13:06',
      apiName: 'Beta Location Retrieval API',
      method: 'POST',
      endpoint: '/location-retrieval/retrieve',
      statusCode: 200,
      stage: 'ACTION',
      summary: isCyclone
        ? `CAMARA v0.5.0 retrieved verified coordinates for ${targetSensor.id} & ${baseState.tower.id} to route UAV structural inspection.`
        : `CAMARA v0.5.0 retrieved verified coordinates (${targetSensor.position.lat}, ${targetSensor.position.lng}) for BVLOS dispatch.`,
      requestPayload: {
        device: {
          networkAccessIdentifier: deviceNai,
          ipv4Address: { publicAddress: deviceIp },
        },
        maxAge: 30,
      },
      responsePayload: {
        lastLocationTime: '2026-11-17T17:12:43+11:00',
        area: {
          areaType: 'CIRCLE',
          center: {
            latitude: targetSensor.position.lat,
            longitude: targetSensor.position.lng,
          },
          radius: 12,
        },
      },
    },
    {
      id: `log-edge-disc-${Date.now()}-3`,
      timestamp: '17:13:07',
      apiName: 'Simple Edge Discovery API',
      method: 'GET',
      endpoint: '/simple-edge-discovery/v1/edge-cloud-zones?filter=closest',
      statusCode: 200,
      stage: 'DECISION',
      summary: `Discovered closest fiber-connected Telstra MEC zone ${baseState.edgeNode.id} (${edgeZoneId}) for low-latency AI frame processing.`,
      requestPayload: {
        queryParams: { filter: 'closest' },
        device: { ipv4Address: { publicAddress: '203.42.88.14' } },
      },
      responsePayload: {
        edgeCloudZones: [
          {
            edgeCloudZoneId: edgeZoneId,
            edgeCloudZoneName: baseState.edgeNode.id,
            edgeCloudProvider: 'Telstra MEC Fiber',
            status: 'ACTIVE',
            fiberBackhaulGbps: 10,
            coordinates: {
              latitude: baseState.edgeNode.position.lat,
              longitude: baseState.edgeNode.position.lng,
            },
          },
        ],
      },
    },
    {
      id: `log-edge-app-${Date.now()}-4`,
      timestamp: '17:13:08',
      apiName: 'Edge Application Management API',
      method: 'POST',
      endpoint: '/edge-application-management/v1/appinstances',
      statusCode: 201,
      stage: 'ACTION',
      summary: `Deployed AI decision app (${baseState.edgeNode.model}) onto ${baseState.edgeNode.id} (${edgeZoneId}), exposing endpoint 198.51.100.42:8443.`,
      requestPayload: {
        name: `${baseState.hazardType}-decision-engine`,
        appId: edgeAppId,
        edgeCloudZoneId: edgeZoneId,
        kubernetesClusterRef: `${edgeZoneId}-k8s-gpu`,
      },
      responsePayload: {
        appInstanceId: edgeAppInstanceId,
        edgeCloudZoneId: edgeZoneId,
        status: 'INSTANTIATED',
        componentEndpointInfo: [
          {
            interfaceName: 'edge-ai-ingest',
            accessPoints: {
              ipv4Addresses: ['198.51.100.42'],
              port: 8443,
            },
          },
        ],
      },
    },
    {
      id: `log-qod-${Date.now()}-5`,
      timestamp: '17:13:09',
      apiName: 'Quality on Demand (QoD) API',
      method: 'POST',
      endpoint: '/quality-on-demand/v1/sessions',
      statusCode: 201,
      stage: 'ACTION',
      summary: `${baseState.drone.id} launched. Prioritized CAMARA QoD slice bound UAV (203.42.88.14) to deployed Edge-AI endpoint (198.51.100.42).`,
      requestPayload: {
        device: { ipv4Address: { publicAddress: '203.42.88.14' } },
        applicationServer: { ipv4Address: '198.51.100.42' },
        qosProfile: 'QOS_E',
        duration: 1800,
        sink: 'https://api.ecosync-ntn.au/callbacks/qod',
      },
      responsePayload: {
        sessionId: 'qod-ntn-88412',
        qosProfile: 'QOS_E',
        qosStatus: 'AVAILABLE',
        simulatedLatencyMs: 85,
        uplinkBandwidthMbps: 6.5,
      },
    },
  ];

  return {
    ...baseState,
    tier: 3,
    canopyBlockageActive: true,
    sensors: updatedSensors,
    drone: {
      ...baseState.drone,
      targetSensorId: targetSensor.id,
      phase: 'LAUNCHING',
      progress: 0.08,
      currentPosition: interpolateGeoPoint(
        baseState.drone.homePosition,
        targetSensor.position,
        0.08
      ),
      c2Link: 'NTN_QOD_PRIORITY',
      qodLatencyMs: 85,
      altitudeM: 95,
    },
    edgeNode: {
      ...baseState.edgeNode,
      status: 'ANALYZING_FOOTAGE',
      payloadSizeKb: 38,
      confidencePct: isFire ? 96.4 : isFlood ? 94.8 : 95.7,
    },
    logs: [...newLogs, ...baseState.logs],
    verificationOutcome: 'PENDING_REVIEW',
    agenticRationale: isCyclone
      ? `Cyclone eyewall occluded ground NTN. ${baseState.drone.id} launched over QoD NTN C2 to inspect ${baseState.tower.id} & CBD substation, streaming frames to ${baseState.edgeNode.id} (${baseState.edgeNode.model}) to verify physical infrastructure damage.`
      : `Ground node NTN link occluded by ${
          isFire ? 'heavy smoke & forest canopy' : 'storm cloudburst & culvert structure'
        } (risk 38%). ${baseState.drone.id} launched via QoD NTN C2 and streaming frames to ${baseState.edgeNode.id} for Edge-AI footage analysis.`,
    stepIndex: 2,
  };
}

export function advanceDroneFlight(state: SimulationState, deltaProgress = 0.055): SimulationState {
  if (state.tier !== 3 || !state.drone.targetSensorId) {
    return state;
  }
  const targetSensor = state.sensors.find((s) => s.id === state.drone.targetSensorId);
  if (!targetSensor) return state;

  if (state.drone.phase === 'RETURNING') {
    const nextProgress = Math.max(0, Number((state.drone.progress - deltaProgress).toFixed(3)));
    const docked = nextProgress <= 0;
    const nextPosition = interpolateGeoPoint(
      state.drone.homePosition,
      targetSensor.position,
      nextProgress
    );

    const edgeAppInstanceId =
      state.hazardType === 'bushfire'
        ? 'inst-gipps-flame-01'
        : state.hazardType === 'flood'
          ? 'inst-riverina-hydro-02'
          : 'inst-townsville-infra-03';

    const dockTeardownLogs: ApiLogEntry[] = docked
      ? [
          {
            id: `log-qod-del-${Date.now()}-1`,
            timestamp: '17:14:20',
            apiName: 'Quality on Demand (QoD) API',
            method: 'DELETE',
            endpoint: '/quality-on-demand/v1/sessions/qod-ntn-88412',
            statusCode: 204,
            stage: 'ACTION',
            summary: `Released QoD priority slice (qod-ntn-88412) after ${state.drone.id} docked safely at hangar.`,
            requestPayload: { pathParams: { sessionId: 'qod-ntn-88412' } },
            responsePayload: { sessionId: 'qod-ntn-88412', status: 'DELETED' },
          },
          {
            id: `log-edge-del-${Date.now()}-2`,
            timestamp: '17:14:21',
            apiName: 'Edge Application Management API',
            method: 'DELETE',
            endpoint: `/edge-application-management/v1/appinstances/${edgeAppInstanceId}`,
            statusCode: 204,
            stage: 'ACTION',
            summary: `Terminated transient Edge-AI decision container (${edgeAppInstanceId}) on ${state.edgeNode.id} after proof archival.`,
            requestPayload: { pathParams: { appInstanceId: edgeAppInstanceId } },
            responsePayload: { appInstanceId: edgeAppInstanceId, status: 'TERMINATED' },
          },
        ]
      : [];

    return {
      ...state,
      drone: {
        ...state.drone,
        progress: nextProgress,
        currentPosition: nextPosition,
        phase: docked ? 'STANDBY' : 'RETURNING',
        c2Link: docked ? 'IDLE' : 'NTN_QOD_PRIORITY',
        altitudeM: docked ? 0 : 95,
        batteryPct: Math.max(66, Math.round(89 - (1 - nextProgress) * 5)),
      },
      edgeNode: docked
        ? {
            ...state.edgeNode,
            status: 'STANDBY',
          }
        : state.edgeNode,
      logs: docked ? [...dockTeardownLogs, ...state.logs] : state.logs,
      agenticRationale: docked
        ? `${state.drone.id} docked inside solar hangar; QoD slice (qod-ntn-88412) released and Edge-AI app instance (${edgeAppInstanceId}) terminated.`
        : state.agenticRationale,
    };
  }

  if (state.drone.phase !== 'LAUNCHING' && state.drone.phase !== 'EN_ROUTE') {
    return state;
  }

  const nextProgress = Math.min(1, Number((state.drone.progress + deltaProgress).toFixed(3)));
  const arrived = nextProgress >= 1;
  const nextPosition = interpolateGeoPoint(
    state.drone.homePosition,
    targetSensor.position,
    nextProgress
  );

  const isCyclone = state.hazardType === 'cyclone';

  const updatedSensors = arrived
    ? state.sensors.map((s) => {
        if (s.id === targetSensor.id) {
          return {
            ...s,
            status: 'DRONE_VERIFIED' as const,
            infraDamageCheck: isCyclone ? ('DAMAGED_BACKHAUL' as const) : s.infraDamageCheck,
          };
        }
        if (isCyclone) {
          return {
            ...s,
            infraDamageCheck:
              s.id === state.sensors[2]?.id
                ? ('INTACT_POWER_OUT' as const)
                : ('DAMAGED_BACKHAUL' as const),
          };
        }
        return s;
      })
    : state.sensors;

  return {
    ...state,
    sensors: updatedSensors,
    drone: {
      ...state.drone,
      progress: nextProgress,
      currentPosition: nextPosition,
      phase: arrived ? 'ON_STATION' : 'EN_ROUTE',
      altitudeM: arrived ? 120 : 110,
      batteryPct: Math.max(72, Math.round(98 - nextProgress * 9)),
    },
    edgeNode: {
      ...state.edgeNode,
      status: arrived ? 'PROOF_READY' : 'ANALYZING_FOOTAGE',
      payloadSizeKb: 38,
      confidencePct: state.hazardType === 'bushfire' ? 96.4 : state.hazardType === 'flood' ? 94.8 : 95.7,
    },
    stepIndex: arrived ? 3 : 2,
  };
}

export function resolveDroneVerification(
  state: SimulationState,
  outcome: 'CONFIRMED_HAZARD' | 'FALSE_ALARM'
): SimulationState {
  if (state.tier !== 3 || state.drone.phase !== 'ON_STATION' || state.verificationOutcome !== 'PENDING_REVIEW') {
    return state;
  }

  const isConfirmed = outcome === 'CONFIRMED_HAZARD';
  const targetSensor = state.sensors.find((s) => s.id === state.targetSensorId)!;
  const isCyclone = state.hazardType === 'cyclone';

  const logEntry: ApiLogEntry = {
    id: `log-verify-${Date.now()}`,
    timestamp: '17:13:45',
    apiName: 'Quality on Demand (QoD) API',
    method: 'POST',
    endpoint: '/quality-on-demand/v1/sessions/qod-ntn-88412/extend',
    statusCode: 200,
    stage: 'ACTION',
    summary: isConfirmed
      ? isCyclone
        ? `Confirmed sheared backhaul & flooded transformer near ${state.tower.id}. Telstra field repair & SES crews dispatched; ${state.drone.id} queued for return to box.`
        : `Responder confirmed active ${state.hazardType} at ${targetSensor.id}. CFA/SES units dispatched; ${state.drone.id} queued for return to box.`
      : isCyclone
        ? `Edge-AI confirmed tower hardware intact (power blackout only). Emergency structural crew roll averted; ${state.drone.id} returning to box.`
        : `Responder dismissed false alarm at ${targetSensor.id}. Zero emergency trucks deployed; ${state.drone.id} returning to box.`,
    requestPayload: {
      incidentSensorId: targetSensor.id,
      verificationDecision: outcome,
      verifiedCoordinates: {
        lat: targetSensor.position.lat,
        lng: targetSensor.position.lng,
      },
    },
    responsePayload: {
      dispatchStatus: isConfirmed
        ? isCyclone
          ? 'FIELD_RIG_REPAIR_CREW_DISPATCHED'
          : 'CREWS_DISPATCHED_TO_EXACT_COORDS'
        : 'FALSE_ALARM_AVERTED',
      truckRollSaved: !isConfirmed,
    },
  };

  return {
    ...state,
    verificationOutcome: outcome,
    falseAlarmProbabilityPct: isConfirmed ? 0 : 100,
    logs: [logEntry, ...state.logs],
    agenticRationale: isConfirmed
      ? isCyclone
        ? `Edge-AI optical & thermal inspection confirmed damaged RF feeder cables on ${state.tower.id} during CBD blackout. Telstra restoration & SES crews routed directly to verified coordinates.`
        : `Active ${state.hazardType} visually confirmed via Edge-AI optical & thermal feed over prioritized NTN link. Emergency crews routed to exact Telstra-verified coordinates.`
      : isCyclone
        ? `Edge-AI aerial check confirmed tower mast is structurally intact (0V grid outage only). Emergency structural dispatch stood down.`
        : `Edge-AI aerial check ruled out hazard. Ground crews stood down—preventing an unnecessary hazardous truck roll.`,
  };
}

export function startDroneReturn(state: SimulationState): SimulationState {
  if (
    state.tier !== 3 ||
    state.drone.phase !== 'ON_STATION' ||
    (state.verificationOutcome !== 'CONFIRMED_HAZARD' && state.verificationOutcome !== 'FALSE_ALARM')
  ) {
    return state;
  }

  return {
    ...state,
    drone: {
      ...state.drone,
      phase: 'RETURNING',
      progress: 1,
      altitudeM: 95,
    },
    agenticRationale: `${state.drone.id} mission verified (${state.verificationOutcome === 'CONFIRMED_HAZARD' ? 'damage/hazard confirmed' : 'intact / false alarm averted'}). Returning autonomously to ${state.drone.stationName}.`,
  };
}

export function switchHazardType(
  state: SimulationState,
  hazardType: HazardType
): SimulationState {
  if (state.hazardType === hazardType) {
    return state;
  }
  return createInitialSimulationState(hazardType);
}
