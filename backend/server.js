require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const Booking = require('./models/Booking');

async function start() {
  if (!process.env.MONGO_URI || (process.env.JWT_SECRET?.trim().length || 0) < 32) {
    throw new Error('Set MONGO_URI and JWT_SECRET (at least 32 characters)');
  }
  await connectDB();
  if (await Booking.exists({ minutes: { $exists: false } })) {
    throw new Error(
      'Legacy bookings detected. Use a fresh database or migrate records before starting.',
    );
  }
  await Promise.all([Booking.createIndexes(), require('./models/User').createIndexes()]);
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log('Salon Abeela API listening on port ' + port));
}

start().catch((error) => {
  console.error('Startup failed', error.message);
  process.exit(1);
});
