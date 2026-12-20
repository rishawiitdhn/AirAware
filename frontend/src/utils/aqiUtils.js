import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const AQI_CATEGORIES = [
  {
    key: 'Good',
    label: 'Good',
    min: 0,
    max: 50,
    color: '#16A34A',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    dotClass: 'bg-emerald-600',
    advisory: 'Favorable air-quality conditions based on available readings.',
    impact: 'Minimal impact. Suitable for outdoor cricket, running, and training.',
  },
  {
    key: 'Satisfactory',
    label: 'Satisfactory',
    min: 51,
    max: 100,
    color: '#65A30D',
    bgClass: 'bg-lime-50',
    textClass: 'text-lime-700',
    borderClass: 'border-lime-200',
    dotClass: 'bg-lime-600',
    advisory: 'Generally acceptable, with appropriate awareness.',
    impact: 'Minor breathing discomfort possible for unusually sensitive individuals.',
  },
  {
    key: 'Moderate',
    label: 'Moderate',
    min: 101,
    max: 200,
    color: '#CA8A04',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    dotClass: 'bg-amber-500',
    advisory: 'Consider individual sensitivity and reduce strenuous activity where appropriate.',
    impact: 'Breathing discomfort possible for people with asthma, lung, or heart conditions.',
  },
  {
    key: 'Poor',
    label: 'Poor',
    min: 201,
    max: 300,
    color: '#EA580C',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-200',
    dotClass: 'bg-orange-600',
    advisory: 'Recommend postponing strenuous outdoor practice.',
    impact: 'Breathing discomfort on prolonged exposure for most people.',
  },
  {
    key: 'Very Poor',
    label: 'Very Poor',
    min: 301,
    max: 400,
    color: '#DC2626',
    bgClass: 'bg-red-50',
    textClass: 'text-red-800',
    borderClass: 'border-red-200',
    dotClass: 'bg-red-600',
    advisory: 'Strongly recommend avoiding outdoor strenuous activities.',
    impact: 'Respiratory illness risk on prolonged exposure; pronounced effect on sensitive groups.',
  },
  {
    key: 'Severe',
    label: 'Severe',
    min: 401,
    max: 500,
    color: '#7F1D1D',
    bgClass: 'bg-rose-100',
    textClass: 'text-rose-950',
    borderClass: 'border-rose-300',
    dotClass: 'bg-rose-900',
    advisory: 'Advise against outdoor strenuous activities.',
    impact: 'Affects healthy people and seriously impacts those with existing conditions.',
  },
];

export function getAqiCategory(aqi) {
  if (aqi === null || aqi === undefined || Number.isNaN(Number(aqi))) {
    return {
      key: 'Unknown',
      label: 'Unavailable',
      color: '#64748B',
      bgClass: 'bg-slate-100',
      textClass: 'text-slate-700',
      borderClass: 'border-slate-200',
      dotClass: 'bg-slate-500',
      advisory: 'AQI reading is currently unavailable. Check back shortly.',
      impact: 'No verified measurement available.',
    };
  }
  const value = Number(aqi);
  return (
    AQI_CATEGORIES.find((c) => value >= c.min && value <= c.max) ||
    AQI_CATEGORIES[AQI_CATEGORIES.length - 1]
  );
}

export function getFreshnessInfo(timestamp) {
  if (!timestamp) {
    return {
      label: 'Unknown',
      status: 'stale',
      ageMinutes: null,
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    };
  }
  const diffMinutes = Math.max(0, dayjs().diff(dayjs(timestamp), 'minute'));
  const relative = dayjs(timestamp).fromNow();

  if (diffMinutes <= 45) {
    return {
      label: `Fresh (${relative})`,
      status: 'fresh',
      ageMinutes: diffMinutes,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (diffMinutes <= 180) {
    return {
      label: `Recent (${relative})`,
      status: 'recent',
      ageMinutes: diffMinutes,
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  return {
    label: `Stale (${relative})`,
    status: 'stale',
    ageMinutes: diffMinutes,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  };
}

export function getDataTypeBadge(dataType) {
  switch ((dataType || '').toLowerCase()) {
    case 'live':
      return {
        label: 'Live Reading',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'cached':
      return {
        label: 'Cached (DynamoDB)',
        className: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    default:
      return {
        label: 'Unable to Fetch',
        className: 'bg-red-50 text-red-700 border-red-200',
      };
  }
}

export function formatTimestamp(ts) {
  if (!ts) return 'Unavailable';
  return dayjs(ts).format('DD MMM YYYY, hh:mm A');
}
