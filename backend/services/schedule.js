const staff = ['Hemamali', 'Wageesha', 'Nishadi', 'Rasula'];
const any = 'Any Available';
const times = Array.from({ length: 9 }, (_, i) => {
  const h = i + 9;
  return (h % 12 || 12) + ':00 ' + (h < 12 ? 'AM' : 'PM');
});

function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status, expose: true });
}

function duration(value) {
  check(
    typeof value === 'string' && /^[1-9]\d{0,2}( min)?$/.test(value) && parseInt(value, 10) <= 600,
    'Use a duration in minutes, e.g. 60 min',
  );
  return parseInt(value, 10);
}

// All starts are on the hour. A partial final hour blocks that start too.
function openings(date, stylist, minutes, busy, now = new Date()) {
  check(
    typeof date === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(date) &&
      Number.isFinite(Date.parse(date)) &&
      new Date(date).toISOString().startsWith(date),
    'Invalid date',
  );
  check(stylist === any || staff.includes(stylist), 'Unknown stylist');
  check(
    Number.isInteger(minutes) && minutes > 0 && minutes <= 600,
    'Choose fewer services for one visit',
  );
  const day = new Date(date).getUTCDay();
  const close = day === 0 ? 16 : day === 6 ? 18 : 19;
  const candidates = stylist === any ? staff : [stylist];
  const options = [];
  times.forEach((timeSlot, i) => {
    const start = i + 9;
    const instant = Date.parse(date + 'T' + String(start).padStart(2, '0') + ':00:00+05:30');
    if (instant <= now.getTime() || (day === 0 && start < 10) || start * 60 + minutes > close * 60)
      return;
    const hours = Array.from({ length: Math.ceil(minutes / 60) }, (_, j) => start + j);
    for (const name of candidates) {
      if (!busy.some((b) => b.stylist === name && hours.some((h) => b.hours.includes(h)))) {
        options.push({ timeSlot, stylist: name, hours });
      }
    }
  });
  return options;
}

module.exports = { staff, any, times, check, duration, openings };
