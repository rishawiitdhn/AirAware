/**
 * Clearly labeled demonstration dataset for AirAware.
 * Used only when live external APIs or DynamoDB cached readings are unavailable.
 * Real geographic coordinates are used for Dhanbad and major Indian cities.
 */

export const CITIES = {
  dhanbad: {
    cityId: 'dhanbad',
    cityName: 'Dhanbad',
    state: 'Jharkhand',
    latitude: 23.7957,
    longitude: 86.4304,
  },
  delhi: {
    cityId: 'delhi',
    cityName: 'New Delhi',
    state: 'Delhi',
    latitude: 28.6139,
    longitude: 77.209,
  },
  patna: {
    cityId: 'patna',
    cityName: 'Patna',
    state: 'Bihar',
    latitude: 25.5941,
    longitude: 85.1376,
  },
  ranchi: {
    cityId: 'ranchi',
    cityName: 'Ranchi',
    state: 'Jharkhand',
    latitude: 23.3441,
    longitude: 85.3096,
  },
  kolkata: {
    cityId: 'kolkata',
    cityName: 'Kolkata',
    state: 'West Bengal',
    latitude: 22.5726,
    longitude: 88.3639,
  },
  bengaluru: {
    cityId: 'bengaluru',
    cityName: 'Bengaluru',
    state: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
  },
};

export const DEMO_LOCATIONS = [
  // Dhanbad Grounds
  {
    locationId: 'dhn-iit-ism-oval',
    name: 'IIT (ISM) Oval Cricket Ground',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.8143,
    longitude: 86.4412,
    type: 'ground',
  },
  {
    locationId: 'dhn-birsa-golf-ground',
    name: 'Golf Ground (Birsa Munda Park Area)',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.8035,
    longitude: 86.4328,
    type: 'ground',
  },
  {
    locationId: 'dhn-railway-stadium',
    name: 'Dhanbad Railway Stadium Ground',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.7921,
    longitude: 86.4289,
    type: 'ground',
  },
  {
    locationId: 'dhn-digwadih-stadium',
    name: 'Tata Digwadih Stadium',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.6947,
    longitude: 86.4184,
    type: 'ground',
  },
  // Dhanbad Monitoring Stations
  {
    locationId: 'stn-dhn-saraidhela',
    name: 'Saraidhela Campus Reference Station (Demo)',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.8211,
    longitude: 86.4519,
    type: 'station',
  },
  {
    locationId: 'stn-dhn-hirapur',
    name: 'Hirapur Urban Monitor (Demo)',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.7968,
    longitude: 86.4318,
    type: 'station',
  },
  {
    locationId: 'stn-dhn-jharia',
    name: 'Jharia Coalfield Monitor (Demo)',
    city: 'Dhanbad',
    cityId: 'dhanbad',
    state: 'Jharkhand',
    latitude: 23.7418,
    longitude: 86.4126,
    type: 'station',
  },

  // Delhi Grounds & Stations
  {
    locationId: 'del-nehru-stadium',
    name: 'Jawaharlal Nehru Stadium Outer Ground',
    city: 'New Delhi',
    cityId: 'delhi',
    state: 'Delhi',
    latitude: 28.5828,
    longitude: 77.2344,
    type: 'ground',
  },
  {
    locationId: 'del-feroz-shah',
    name: 'Arun Jaitley Stadium Practice Nets',
    city: 'New Delhi',
    cityId: 'delhi',
    state: 'Delhi',
    latitude: 28.6379,
    longitude: 77.2432,
    type: 'ground',
  },
  {
    locationId: 'del-siri-fort',
    name: 'Siri Fort Sports Complex Ground',
    city: 'New Delhi',
    cityId: 'delhi',
    state: 'Delhi',
    latitude: 28.5535,
    longitude: 77.2167,
    type: 'ground',
  },
  {
    locationId: 'stn-del-lodhi',
    name: 'Lodhi Road IMD Monitor (Demo)',
    city: 'New Delhi',
    cityId: 'delhi',
    state: 'Delhi',
    latitude: 28.5918,
    longitude: 77.2273,
    type: 'station',
  },
  {
    locationId: 'stn-del-ito',
    name: 'ITO CPCB Station (Demo)',
    city: 'New Delhi',
    cityId: 'delhi',
    state: 'Delhi',
    latitude: 28.6286,
    longitude: 77.241,
    type: 'station',
  },

  // Ranchi Grounds & Stations
  {
    locationId: 'rnc-jsca-oval',
    name: 'JSCA International Stadium Oval',
    city: 'Ranchi',
    cityId: 'ranchi',
    state: 'Jharkhand',
    latitude: 23.3106,
    longitude: 85.2746,
    type: 'ground',
  },
  {
    locationId: 'rnc-morabadi',
    name: 'Morabadi Football & Athletics Ground',
    city: 'Ranchi',
    cityId: 'ranchi',
    state: 'Jharkhand',
    latitude: 23.3951,
    longitude: 85.3358,
    type: 'ground',
  },
  {
    locationId: 'rnc-birsa-munda',
    name: 'Birsa Munda Athletics Stadium',
    city: 'Ranchi',
    cityId: 'ranchi',
    state: 'Jharkhand',
    latitude: 23.3471,
    longitude: 85.3821,
    type: 'ground',
  },
  {
    locationId: 'stn-rnc-albert-ekka',
    name: 'Ranchi Central Monitor (Demo)',
    city: 'Ranchi',
    cityId: 'ranchi',
    state: 'Jharkhand',
    latitude: 23.3689,
    longitude: 85.325,
    type: 'station',
  },

  // Patna Grounds & Stations
  {
    locationId: 'pat-moin-ul-haq',
    name: 'Moin-ul-Haq Stadium Ground',
    city: 'Patna',
    cityId: 'patna',
    state: 'Bihar',
    latitude: 25.6038,
    longitude: 85.1618,
    type: 'ground',
  },
  {
    locationId: 'pat-gandhi-maidan',
    name: 'Gandhi Maidan Sports Zone',
    city: 'Patna',
    cityId: 'patna',
    state: 'Bihar',
    latitude: 25.6194,
    longitude: 85.1445,
    type: 'ground',
  },
  {
    locationId: 'pat-patliputra',
    name: 'Patliputra Sports Complex',
    city: 'Patna',
    cityId: 'patna',
    state: 'Bihar',
    latitude: 25.5912,
    longitude: 85.1581,
    type: 'ground',
  },
  {
    locationId: 'stn-pat-eco-park',
    name: 'Patna Rajbansi Nagar Station (Demo)',
    city: 'Patna',
    cityId: 'patna',
    state: 'Bihar',
    latitude: 25.6085,
    longitude: 85.1182,
    type: 'station',
  },

  // Kolkata Grounds & Stations
  {
    locationId: 'kol-maidan',
    name: 'Kolkata Maidan Cricket Ground',
    city: 'Kolkata',
    cityId: 'kolkata',
    state: 'West Bengal',
    latitude: 22.5579,
    longitude: 88.3474,
    type: 'ground',
  },
  {
    locationId: 'kol-salt-lake',
    name: 'Salt Lake Yuva Bharati Practice Ground',
    city: 'Kolkata',
    cityId: 'kolkata',
    state: 'West Bengal',
    latitude: 22.5689,
    longitude: 88.4092,
    type: 'ground',
  },
  {
    locationId: 'kol-rabindra-sarobar',
    name: 'Rabindra Sarobar Stadium',
    city: 'Kolkata',
    cityId: 'kolkata',
    state: 'West Bengal',
    latitude: 22.5123,
    longitude: 88.3612,
    type: 'ground',
  },
  {
    locationId: 'stn-kol-victoria',
    name: 'Victoria Memorial Monitor (Demo)',
    city: 'Kolkata',
    cityId: 'kolkata',
    state: 'West Bengal',
    latitude: 22.5448,
    longitude: 88.3426,
    type: 'station',
  },

  // Bengaluru Grounds & Stations
  {
    locationId: 'blr-cubbon',
    name: 'Cubbon Park Athletics & Cricket Lawn',
    city: 'Bengaluru',
    cityId: 'bengaluru',
    state: 'Karnataka',
    latitude: 12.9763,
    longitude: 77.5929,
    type: 'ground',
  },
  {
    locationId: 'blr-kanteerava',
    name: 'Sree Kanteerava Outdoor Stadium',
    city: 'Bengaluru',
    cityId: 'bengaluru',
    state: 'Karnataka',
    latitude: 12.9701,
    longitude: 77.5936,
    type: 'ground',
  },
  {
    locationId: 'blr-alur',
    name: 'KSCA Alur Cricket Ground',
    city: 'Bengaluru',
    cityId: 'bengaluru',
    state: 'Karnataka',
    latitude: 13.0672,
    longitude: 77.4547,
    type: 'ground',
  },
  {
    locationId: 'stn-blr-bwssb',
    name: 'Bengaluru City Central Station (Demo)',
    city: 'Bengaluru',
    cityId: 'bengaluru',
    state: 'Karnataka',
    latitude: 12.9756,
    longitude: 77.5891,
    type: 'station',
  },
];

export function getDemoStationReadings() {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString();

  return [
    {
      readingId: 'demo-stn-dhn-saraidhela',
      stationId: 'stn-dhn-saraidhela',
      locationId: 'stn-dhn-saraidhela',
      cityId: 'dhanbad',
      aqi: 118,
      pm25: 65,
      pm10: 128,
      timestamp: minsAgo(22),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-dhn-hirapur',
      stationId: 'stn-dhn-hirapur',
      locationId: 'stn-dhn-hirapur',
      cityId: 'dhanbad',
      aqi: 168,
      pm25: 81,
      pm10: 194,
      timestamp: minsAgo(35),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-dhn-jharia',
      stationId: 'stn-dhn-jharia',
      locationId: 'stn-dhn-jharia',
      cityId: 'dhanbad',
      aqi: 246,
      pm25: 105,
      pm10: 292,
      timestamp: minsAgo(210), // intentionally stale to demonstrate staleness penalty
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-del-lodhi',
      stationId: 'stn-del-lodhi',
      locationId: 'stn-del-lodhi',
      cityId: 'delhi',
      aqi: 238,
      pm25: 102,
      pm10: 274,
      timestamp: minsAgo(25),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-del-ito',
      stationId: 'stn-del-ito',
      locationId: 'stn-del-ito',
      cityId: 'delhi',
      aqi: 289,
      pm25: 118,
      pm10: 332,
      timestamp: minsAgo(40),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-rnc-albert-ekka',
      stationId: 'stn-rnc-albert-ekka',
      locationId: 'stn-rnc-albert-ekka',
      cityId: 'ranchi',
      aqi: 94,
      pm25: 56,
      pm10: 94,
      timestamp: minsAgo(18),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-pat-eco-park',
      stationId: 'stn-pat-eco-park',
      locationId: 'stn-pat-eco-park',
      cityId: 'patna',
      aqi: 214,
      pm25: 94,
      pm10: 256,
      timestamp: minsAgo(30),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-kol-victoria',
      stationId: 'stn-kol-victoria',
      locationId: 'stn-kol-victoria',
      cityId: 'kolkata',
      aqi: 152,
      pm25: 76,
      pm10: 168,
      timestamp: minsAgo(28),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
    {
      readingId: 'demo-stn-blr-bwssb',
      stationId: 'stn-blr-bwssb',
      locationId: 'stn-blr-bwssb',
      cityId: 'bengaluru',
      aqi: 72,
      pm25: 42,
      pm10: 71,
      timestamp: minsAgo(15),
      source: 'AirAware Demo Dataset',
      dataType: 'demo',
    },
  ];
}

export function getDemoHistoryPoints(cityId, range = '7d') {
  const baseAqiMap = {
    dhanbad: 155,
    delhi: 255,
    patna: 215,
    ranchi: 92,
    kolkata: 150,
    bengaluru: 70,
  };
  const base = baseAqiMap[cityId] || 140;
  const count = range === '24h' ? 12 : range === '30d' ? 15 : 7;
  const points = [];

  for (let i = count - 1; i >= 0; i--) {
    // Deterministic winter diurnal/weekly pattern for demo clarity
    const wave = Math.round(Math.sin(i * 0.9) * 24 + Math.cos(i * 0.4) * 12);
    const aqi = Math.max(35, Math.min(450, base + wave));
    const pm25 = Math.round(aqi * 0.48);
    const pm10 = Math.round(aqi * 1.12);
    let label = '';
    if (range === '24h') {
      const hour = (24 + new Date().getHours() - i * 2) % 24;
      label = `${String(hour).padStart(2, '0')}:00`;
    } else {
      const d = new Date(Date.now() - i * (range === '30d' ? 2 : 1) * 86400000);
      label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    }
    points.push({ label, aqi, pm25, pm10 });
  }

  return points;
}
