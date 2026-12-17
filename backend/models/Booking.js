const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    stylist: { type: String, required: true, enum: require('../services/schedule').staff },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    items: [
      {
        _id: false,
        service: mongoose.Schema.Types.ObjectId,
        name: String,
        price: Number,
        minutes: Number,
      },
    ],
    minutes: { type: Number, required: true },
    hours: [Number],
    notes: { type: String, maxlength: 500, default: '' },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

bookingSchema.index(
  { date: 1, stylist: 1, hours: 1 },
  {
    unique: true,
    partialFilterExpression: { 'hours.0': { $exists: true } },
  },
);

module.exports = mongoose.model('Booking', bookingSchema);
