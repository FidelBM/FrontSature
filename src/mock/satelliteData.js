// Mock data for 10 satellites with real-time updates

export const ORBIT_TYPES = {
  LEO: 'LEO',
  MEO: 'MEO',
  GEO: 'GEO'
};

export const satellites = [
  {
    id: 'iss-zarya',
    name: 'ISS (ZARYA)',
    code: 'ISS-001',
    type: 'Estación Espacial Internacional',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NASA/ESA/Roscosmos',
    launchDate: '1998-11-20',
    lifespan: 'Extendida',
    mission: 'Investigación espacial tripulada',
    baseAltitude: 408,
    baseVelocity: 7.66,
    baseLat: 51.6,
    baseLng: -12.5
  },
  {
    id: 'hubble',
    name: 'Hubble Space Telescope',
    code: 'HST-037',
    type: 'Telescopio Espacial',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NASA/ESA',
    launchDate: '1990-04-24',
    lifespan: '30+ años',
    mission: 'Observación astronómica',
    baseAltitude: 547,
    baseVelocity: 7.59,
    baseLat: 28.5,
    baseLng: 45.2
  },
  {
    id: 'sentinel-2a',
    name: 'Sentinel 2A',
    code: 'S2A-023',
    type: 'Observación Terrestre',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'ESA',
    launchDate: '2015-06-23',
    lifespan: '7 años',
    mission: 'Monitoreo de vegetación y agricultura',
    baseAltitude: 786,
    baseVelocity: 7.45,
    baseLat: 98.5,
    baseLng: -78.3
  },
  {
    id: 'sentinel-1a',
    name: 'Sentinel 1A',
    code: 'S1A-014',
    type: 'Radar de Observación',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'ESA',
    launchDate: '2014-04-03',
    lifespan: '7 años',
    mission: 'Radar de apertura sintética',
    baseAltitude: 693,
    baseVelocity: 7.51,
    baseLat: 98.2,
    baseLng: 112.7
  },
  {
    id: 'terra',
    name: 'Terra (EOS AM 1)',
    code: 'TRA-099',
    type: 'Satélite Climático',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NASA',
    launchDate: '1999-12-18',
    lifespan: '6 años (extendido)',
    mission: 'Estudio del clima y medio ambiente',
    baseAltitude: 705,
    baseVelocity: 7.50,
    baseLat: 98.2,
    baseLng: -156.4
  },
  {
    id: 'aqua',
    name: 'Aqua',
    code: 'AQA-002',
    type: 'Satélite de Observación',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NASA',
    launchDate: '2002-05-04',
    lifespan: '6 años (extendido)',
    mission: 'Estudio del ciclo del agua',
    baseAltitude: 705,
    baseVelocity: 7.50,
    baseLat: 98.2,
    baseLng: 67.8
  },
  {
    id: 'noaa-15',
    name: 'NOAA 15',
    code: 'NOA-015',
    type: 'Satélite Meteorológico',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NOAA',
    launchDate: '1998-05-13',
    lifespan: '5 años (extendido)',
    mission: 'Monitoreo meteorológico',
    baseAltitude: 807,
    baseVelocity: 7.44,
    baseLat: 98.7,
    baseLng: -23.5
  },
  {
    id: 'noaa-18',
    name: 'NOAA 18',
    code: 'NOA-018',
    type: 'Satélite Meteorológico',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NOAA',
    launchDate: '2005-05-20',
    lifespan: '5 años (extendido)',
    mission: 'Monitoreo meteorológico',
    baseAltitude: 854,
    baseVelocity: 7.41,
    baseLat: 98.7,
    baseLng: 89.2
  },
  {
    id: 'noaa-19',
    name: 'NOAA 19',
    code: 'NOA-019',
    type: 'Satélite Meteorológico',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'NOAA',
    launchDate: '2009-02-06',
    lifespan: '5 años (extendido)',
    mission: 'Monitoreo meteorológico',
    baseAltitude: 870,
    baseVelocity: 7.40,
    baseLat: 98.7,
    baseLng: -145.8
  },
  {
    id: 'starlink-1007',
    name: 'STARLINK 1007',
    code: 'SL-1007',
    type: 'Satélite de Comunicaciones',
    orbit: ORBIT_TYPES.LEO,
    status: 'Activo',
    operator: 'SpaceX',
    launchDate: '2020-01-29',
    lifespan: '5 años',
    mission: 'Constelación de internet satelital',
    baseAltitude: 550,
    baseVelocity: 7.58,
    baseLat: 53.0,
    baseLng: 134.6
  }
];

// Generate random telemetry data
export const generateTelemetry = (satellite) => {
  const now = Date.now();
  const offset = satellite.id.charCodeAt(0) * 1000;
  
  return {
    battery: 85 + Math.sin((now + offset) / 5000) * 10,
    velocity: satellite.baseVelocity + Math.sin((now + offset) / 3000) * 0.1,
    altitude: satellite.baseAltitude + Math.sin((now + offset) / 4000) * 5,
    latitude: satellite.baseLat + Math.sin((now + offset) / 8000) * 2,
    longitude: satellite.baseLng + Math.cos((now + offset) / 8000) * 3,
    signalStrength: 92 + Math.sin((now + offset) / 2000) * 6,
    temperature: 15 + Math.sin((now + offset) / 6000) * 8,
    solarInput: 88 + Math.sin((now + offset) / 4500) * 8,
    dataRate: 250 + Math.sin((now + offset) / 3500) * 50,
    timestamp: new Date().toISOString()
  };
};

// Generate system logs
const logMessages = [
  'Solar input rerouted',
  'Battery temp spike detected',
  'Signal lock stable',
  'Orbital adjustment complete',
  'Telemetry downlink initiated',
  'System diagnostics: NOMINAL',
  'Antenna array realigned',
  'Ground contact established',
  'Power management: OPTIMAL',
  'Thermal control active',
  'Data compression enabled',
  'Navigation system sync',
  'Payload status: OPERATIONAL'
];

export const generateLog = (satelliteId) => {
  const message = logMessages[Math.floor(Math.random() * logMessages.length)];
  const timestamp = new Date().toISOString().substring(11, 19);
  const status = Math.random() > 0.3 ? 'OK' : 'WARN';
  
  return {
    timestamp,
    message,
    status,
    id: `${satelliteId}-${Date.now()}`
  };
};

// Get satellite by ID
export const getSatelliteById = (id) => {
  return satellites.find(sat => sat.id === id);
};