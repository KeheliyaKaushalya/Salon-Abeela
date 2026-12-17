require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fail = require('./middleware/fail');
const { rateLimit } = require('express-rate-limit');

const app = express();
app.disable('x-powered-by');
app.use(
  ['/api/auth/login', '/api/auth/register', '/api/auth/change-password'],
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
  }),
);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(morgan(':method :status :response-time ms'));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/services', require('./routes/services'));
app.use('/api/users', require('./routes/users'));
app.use('/api/inventory', require('./routes/inventory'));

app.get('/api/health', (_, res) =>
  res.json({ success: true, message: '🌸 Salon Abeela API running' }),
);
app.use((_, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, _, res, __) => fail(res, err));

module.exports = app;
