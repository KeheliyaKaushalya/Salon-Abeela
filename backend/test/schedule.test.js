const test = require('node:test');
const assert = require('node:assert/strict');
const { openings, duration, any, staff } = require('../services/schedule');
const now = new Date('2026-01-05T03:30:00Z');
const free = (date, minutes, busy = [], stylist = staff[0]) =>
  openings(date, stylist, minutes, busy, now);

test('9am Colombo is already unavailable at 03:30 UTC', () => {
  assert.equal(free('2026-01-05', 60)[0].timeSlot, '10:00 AM');
  assert.equal(free('2026-01-04', 60).length, 0);
});
test('Sunday service must finish by 4pm', () => {
  const options = free('2026-01-11', 90);
  assert.equal(options[0].timeSlot, '10:00 AM');
  assert.equal(options.at(-1).timeSlot, '2:00 PM');
});
test('Saturday closes earlier than Friday', () => {
  assert.equal(free('2026-01-09', 120).at(-1).timeSlot, '5:00 PM');
  assert.equal(free('2026-01-10', 120).at(-1).timeSlot, '4:00 PM');
});
test('blocks overlapping starts on either side of existing appointment', () => {
  const options = free('2026-01-06', 75, [{ stylist: staff[0], hours: [10, 11] }]);
  assert.equal(options[0].timeSlot, '12:00 PM');
});
test('any stylist uses another free team member', () => {
  const options = free('2026-01-06', 60, [{ stylist: staff[0], hours: [9] }], any);
  assert.equal(options[0].stylist, staff[1]);
});
test('rejects invalid dates, stylists and duration units', () => {
  assert.throws(() => free('2026-02-30', 60));
  assert.throws(() => free('2026-01-06', 60, [], 'Unknown'));
  assert.throws(() => duration('2 hours'));
  assert.equal(duration('120 min'), 120);
});
