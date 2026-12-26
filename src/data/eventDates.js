export function formatEventDateRange(start, end) {
  const from = new Date(start), to = new Date(end);
  if (!start || !Number.isFinite(from.getTime())) return 'Date to be announced';
  const options = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' };
  if (!end || !Number.isFinite(to.getTime())) return from.toLocaleDateString('en-IN', options);
  const dateTime = { ...options, hour: 'numeric', minute: '2-digit', hour12: true };
  return `${from.toLocaleString('en-IN', dateTime)} – ${to.toLocaleString('en-IN', dateTime)} IST`;
}
