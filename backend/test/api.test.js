const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const uri = process.env.TEST_MONGO_URI;
if (!uri) {
  test('MongoDB integration suite', { skip: 'Set TEST_MONGO_URI to enable' }, () => {});
} else {
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  const app = require('../app');
  const Booking = require('../models/Booking');
  const User = require('../models/User');
  const Service = require('../models/Service');
  let server, base, token, other, admin, request;
  const password = crypto.randomUUID();
  const dbName = 'abeela_test_' + crypto.randomBytes(8).toString('hex');
  async function call(method, path, body, auth = token) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) headers.Authorization = 'Bearer ' + auth;
    const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) });
    return { status: response.status, ...(await response.json()) };
  }

  before(async () => {
    await mongoose.connect(uri, { dbName });
    await Promise.all([Booking.init(), User.init()]);
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = 'http://127.0.0.1:' + server.address().port + '/api';
    const signup = (email) =>
      call('POST', '/auth/register', { email, name: 'Test', password, role: 'admin' });
    token = (await signup('one@example.com')).token;
    other = (await signup('two@example.com')).token;
    await User.create({ name: 'Admin', email: 'admin@example.com', password, role: 'admin' });
    admin = (await call('POST', '/auth/login', { email: 'admin@example.com', password })).token;
    assert.ok(token && other && admin);
    const services = await Service.create(
      ['Cut', 'Colour'].map((name) => ({
        name,
        category: 'Hair',
        price: 50,
        duration: '45 min',
      })),
    );
    request = {
      serviceIds: services.map((s) => s.id),
      date: '2099-01-05',
      stylist: 'Hemamali',
      timeSlot: '10:00 AM',
    };
  });
  after(async () => {
    server?.close();
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  test('role and catalog access enforced by API', async () => {
    assert.equal((await call('GET', '/users', undefined, null)).status, 401);
    assert.equal((await call('GET', '/services?all=true')).status, 403);
    assert.equal((await call('GET', '/bookings/reports')).status, 403);
    assert.equal((await call('POST', '/bookings', request, admin)).status, 403);
    assert.equal(
      (
        await call(
          'POST',
          '/inventory',
          { name: 'Test', category: 'Hair', stock: 1, minStock: 2, price: 20 },
          admin,
        )
      ).status,
      201,
    );
  });
  test('invalid and inactive services cannot create partial visits', async () => {
    const inactive = await Service.create({
      name: 'Old',
      category: 'Hair',
      price: 5,
      duration: '30 min',
      isActive: false,
    });
    for (const id of ['bad', inactive.id, request.serviceIds[0]]) {
      assert.equal(
        (await call('POST', '/bookings', { ...request, serviceIds: [...request.serviceIds, id] }))
          .status,
        400,
      );
    }
    assert.equal(await Booking.countDocuments(), 0);
  });
  test('concurrent requests yield one visit, one conflict and a protected snapshot', async () => {
    const results = await Promise.all(
      [token, other].map((auth) => call('POST', '/bookings', { ...request, price: 1 }, auth)),
    );
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
    const index = results.findIndex((r) => r.status === 201);
    const { booking } = results[index];
    const owner = [token, other][index];
    assert.equal(booking.price, 100);
    assert.equal(booking.minutes, 90);
    assert.deepEqual(booking.hours, [10, 11]);
    const path = '/bookings/' + booking._id;
    assert.equal((await call('GET', path, undefined, [other, token][index])).status, 403);
    assert.equal((await call('PUT', path, { status: 'completed' }, owner)).status, 403);
    await assert.rejects(
      Booking.create({
        ...request,
        user: booking.user,
        service: request.serviceIds[0],
        price: 50,
        minutes: 60,
        hours: [11],
        timeSlot: '11:00 AM',
      }),
      { code: 11000 },
    );
    assert.equal((await call('PATCH', path + '/cancel', {}, owner)).status, 200);
    assert.equal((await call('PUT', path, { notes: 'closed' }, owner)).status, 409);
    assert.equal((await call('POST', '/bookings', request)).status, 201);
  });
  test('rescheduling respects duration and reporting splits income by service', async () => {
    const result = await call('POST', '/bookings', { ...request, timeSlot: '1:00 PM' });
    const path = '/bookings/' + result.booking._id;
    assert.equal((await call('PUT', path, { timeSlot: '11:00 AM' })).status, 409);
    assert.equal((await call('PUT', path, { timeSlot: '12:00 PM' })).status, 200);
    assert.equal((await call('PUT', path, { status: 'completed' }, admin)).status, 200);
    const { data } = await call('GET', '/bookings/reports', undefined, admin);
    assert.equal(data.totalRevenue, 100);
    assert.deepEqual(data.revenueByService, { Cut: 50, Colour: 50 });
  });
  test('password rotation invalidates old sessions', async () => {
    const update = await call('PUT', '/auth/change-password', {
      currentPassword: password,
      newPassword: crypto.randomUUID(),
    });
    assert.equal(update.status, 200);
    assert.equal((await call('GET', '/auth/me')).status, 401);
    assert.equal((await call('GET', '/auth/me', undefined, update.token)).status, 200);
  });
}
