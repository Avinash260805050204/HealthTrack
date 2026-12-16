export const getSeverityMeta = (severity) => {
  const score = Number(severity);
  if (score >= 9) {
    return { label: 'Severe', className: 'badge-severe', color: '#dc2626' };
  }
  if (score >= 7) {
    return { label: 'High', className: 'badge-high', color: '#ea580c' };
  }
  if (score >= 4) {
    return { label: 'Moderate', className: 'badge-moderate', color: '#d97706' };
  }
  return { label: 'Mild', className: 'badge-mild', color: '#059669' };
};

export const formatTimestamp = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const toLocalDateTimeInput = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};
