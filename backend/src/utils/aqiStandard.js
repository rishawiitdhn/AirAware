export const INDIAN_AQI_CATEGORIES = [
  {
    key: 'Good',
    min: 0,
    max: 50,
    advisory: 'Favorable air-quality conditions based on available readings.',
  },
  {
    key: 'Satisfactory',
    min: 51,
    max: 100,
    advisory: 'Generally acceptable, with appropriate awareness.',
  },
  {
    key: 'Moderate',
    min: 101,
    max: 200,
    advisory: 'Consider individual sensitivity and reduce strenuous activity where appropriate.',
  },
  {
    key: 'Poor',
    min: 201,
    max: 300,
    advisory: 'Recommend postponing strenuous outdoor practice.',
  },
  {
    key: 'Very Poor',
    min: 301,
    max: 400,
    advisory: 'Strongly recommend avoiding outdoor strenuous activities.',
  },
  {
    key: 'Severe',
    min: 401,
    max: 500,
    advisory: 'Advise against outdoor strenuous activities.',
  },
];

// Indian National AQI (CPCB) breakpoints for PM2.5 and PM10 (24-hr avg / sub-index proxy)
const PM25_BREAKPOINTS = [
  [0, 30, 0, 50],
  [31, 60, 51, 100],
  [61, 90, 101, 200],
  [91, 120, 201, 300],
  [121, 250, 301, 400],
  [251, 500, 401, 500],
];

const PM10_BREAKPOINTS = [
  [0, 50, 0, 50],
  [51, 100, 51, 100],
  [101, 250, 101, 200],
  [251, 350, 201, 300],
  [351, 430, 301, 400],
  [431, 600, 401, 500],
];

function computeSubIndex(value, breakpoints) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null;
  const c = Math.max(0, Number(value));
  for (const [bLow, bHigh, iLow, iHigh] of breakpoints) {
    if (c <= bHigh) {
      return Math.round(((iHigh - iLow) / (bHigh - bLow)) * (c - bLow) + iLow);
    }
  }
  return 500;
}

export function computeIndianAqi(pm25, pm10) {
  const s25 = computeSubIndex(pm25, PM25_BREAKPOINTS);
  const s10 = computeSubIndex(pm10, PM10_BREAKPOINTS);
  if (s25 === null && s10 === null) return null;
  return Math.max(s25 ?? 0, s10 ?? 0);
}

export function getIndianAqiCategory(aqi) {
  if (aqi === null || aqi === undefined || Number.isNaN(Number(aqi))) {
    return {
      key: 'Unknown',
      advisory: 'AQI reading unavailable. Verify local conditions before scheduling.',
    };
  }
  const num = Number(aqi);
  return (
    INDIAN_AQI_CATEGORIES.find((c) => num >= c.min && num <= c.max) ||
    INDIAN_AQI_CATEGORIES[INDIAN_AQI_CATEGORIES.length - 1]
  );
}
