const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { check, openings, duration } = require('./schedule');

async function quote(ids) {
  check(
    Array.isArray(ids) &&
      ids.length &&
      ids.length <= 30 &&
      ids.every((id) => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id)) &&
      new Set(ids).size === ids.length,
    'Select distinct services',
  );
  const services = await Service.find({ _id: { $in: ids }, isActive: true });
  check(services.length === ids.length, 'A selected service is unavailable');
  const items = ids.map((id) => {
    const s = services.find((service) => service.id === id);
    return { service: id, name: s.name, price: s.price, minutes: duration(s.duration) };
  });
  return {
    items,
    service: ids[0],
    price: items.reduce((sum, item) => sum + item.price, 0),
    minutes: items.reduce((sum, item) => sum + item.minutes, 0),
  };
}

async function available(date, stylist, minutes, exclude) {
  const options = openings(date, stylist, minutes, []);
  if (!options.length) return [];
  const filter = { date, status: { $ne: 'cancelled' } };
  if (exclude) filter._id = { $ne: exclude };
  const busy = await Booking.find(filter).select('stylist hours').lean();
  return openings(date, stylist, minutes, busy);
}

async function reserve(booking, date, stylist, timeSlot) {
  const options = await available(date, stylist, booking.minutes, booking._id);
  const slot = options.find((o) => o.timeSlot === timeSlot);
  check(slot, 'This time is unavailable. Choose another start time.', 409);
  Object.assign(booking, slot, { date });
}

module.exports = { available, quote, reserve };
