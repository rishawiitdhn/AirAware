import { getAqiCategory, getDataTypeBadge } from '../utils/aqiUtils';

export function AqiCategoryBadge({ aqi, size = 'md' }) {
  const category = getAqiCategory(aqi);
  const sizeClass =
    size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border ${category.bgClass} ${category.textClass} ${category.borderClass} ${sizeClass}`}
    >
      <span className={`w-2 h-2 rounded-full ${category.dotClass}`} />
      {category.label}
    </span>
  );
}

export function DataTypeBadge({ dataType }) {
  const badge = getDataTypeBadge(dataType);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.className}`}
      title="Data origin transparency indicator"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {badge.label}
    </span>
  );
}
