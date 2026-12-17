const fail = require('../middleware/fail');
const Booking = require('../models/Booking');
const { quote, reserve, available } = require('../services/appointments');
const { check, any, times, staff } = require('../services/schedule');

const endpoint = (handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch (err) {
    fail(res, err);
  }
};

async function owned(req) {
  const booking = await Booking.findById(req.params.id);
  check(booking, 'Booking not found', 404);
  check(req.user.role === 'admin' || booking.user.equals(req.user._id), 'Not authorized', 403);
  return booking;
}

exports.getBookings = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('service', 'name price duration category')
      .sort({ date: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    fail(res, err);
  }
};

exports.getBooking = endpoint(async (req, res) => {
  const booking = await owned(req);
  await booking.populate('user', 'name email phone');
  await booking.populate('service', 'name price duration category');
  res.json({ success: true, booking });
});

exports.createBooking = endpoint(async (req, res) => {
  check(req.user.role === 'user', 'Customer account required', 403);
  const { serviceIds, serviceId, stylist, date, timeSlot, notes } = req.body;
  const details = await quote(serviceIds ?? [serviceId]);
  const booking = new Booking({ ...details, user: req.user._id, notes });
  await reserve(booking, date, stylist, timeSlot);
  await booking.save();
  res.status(201).json({ success: true, booking });
});

async function change(req, res, cancel) {
  const booking = await owned(req);
  check(['pending', 'confirmed'].includes(booking.status), 'Appointment is closed', 409);
  const { stylist, date, timeSlot, notes, status } = req.body;
  if (cancel || status === 'cancelled') {
    booking.status = 'cancelled';
    booking.hours = [];
  } else {
    if (status !== undefined) {
      check(req.user.role === 'admin', 'Admin access required', 403);
      booking.status = status;
    }
    if (date !== undefined || stylist !== undefined || timeSlot !== undefined) {
      await reserve(
        booking,
        date ?? booking.date.toISOString().slice(0, 10),
        stylist ?? booking.stylist,
        timeSlot ?? booking.timeSlot,
      );
    }
    if (notes !== undefined) booking.notes = notes;
  }
  await booking.save();
  res.json({ success: true, booking });
}

exports.updateBooking = endpoint((req, res) => change(req, res, false));
exports.cancelBooking = endpoint((req, res) => change(req, res, true));

exports.getAvailableSlots = endpoint(async (req, res) => {
  const { date, stylist = any, serviceIds, bookingId } = req.query;
  let minutes = 60;
  if (bookingId) {
    const existing = await owned({ user: req.user, params: { id: bookingId } });
    minutes = existing.minutes;
  } else if (serviceIds !== undefined) {
    check(typeof serviceIds === 'string', 'Invalid services');
    minutes = (await quote(serviceIds.split(','))).minutes;
  }
  const options = await available(date, stylist, minutes, bookingId || undefined);
  const free = [...new Set(options.map((o) => o.timeSlot))];
  res.json({ success: true, available: free, booked: times.filter((t) => !free.includes(t)) });
});

exports.deleteBooking = async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Booking deleted' });
  } catch (err) {
    fail(res, err);
  }
};

exports.getReports = async (req, res) => {
  try {
    const bookings = await Booking.find().populate('service', 'name category');
    const completed = bookings.filter((b) => b.status === 'completed');
    const totalRevenue = completed.reduce((s, b) => s + b.price, 0);
    const avgBookingValue = completed.length ? totalRevenue / completed.length : 0;

    // Revenue by service
    const revenueByService = Object.create(null);
    for (const booking of completed) {
      for (const item of booking.items) {
        revenueByService[item.name] = (revenueByService[item.name] || 0) + item.price;
      }
    }

    // Bookings by day of week
    const byDay = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    bookings.forEach((b) => {
      const day = new Date(b.date).toLocaleDateString('en-US', {
        timeZone: 'UTC',
        weekday: 'short',
      });
      if (byDay[day] !== undefined) byDay[day]++;
    });

    // Stylist performance
    const stylistStats = {};
    staff.forEach((s) => {
      const sCompleted = completed.filter((b) => b.stylist === s);
      stylistStats[s] = {
        bookings: bookings.filter((b) => b.stylist === s).length,
        completed: sCompleted.length,
        revenue: sCompleted.reduce((sum, b) => sum + b.price, 0),
      };
    });

    // Monthly revenue
    const monthlyRevenue = {};
    completed.forEach((b) => {
      const key = new Date(b.date).toLocaleDateString('en-US', {
        timeZone: 'UTC',
        month: 'short',
        year: 'numeric',
      });
      monthlyRevenue[key] = (monthlyRevenue[key] || 0) + b.price;
    });

    res.json({
      success: true,
      data: {
        totalRevenue,
        avgBookingValue,
        totalBookings: bookings.length,
        completionRate: bookings.length
          ? Math.round((completed.length / bookings.length) * 100)
          : 0,
        byStatus: {
          pending: bookings.filter((b) => b.status === 'pending').length,
          confirmed: bookings.filter((b) => b.status === 'confirmed').length,
          completed: completed.length,
          cancelled: bookings.filter((b) => b.status === 'cancelled').length,
        },
        revenueByService,
        byDay,
        stylistStats,
        monthlyRevenue,
      },
    });
  } catch (err) {
    fail(res, err);
  }
};
