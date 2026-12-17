import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './Booking.css';

import { useSlots, salonDate, stylists as STYLISTS } from '../services/schedule';

const Booking = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [params] = useSearchParams();
  const initial = params.get('service');
  const [query, setQuery] = useState('');
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState([]);
  const [stylist, setStylist] = useState('Any Available');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [notes, setNotes] = useState('');
  const serviceIds = selected.map((s) => s._id);
  const {
    slots,
    loading: loadingSlots,
    error,
    retry,
  } = useSlots(date, stylist, serviceIds.join(','));
  const [catalog, setCatalog] = useState('loading');
  const [category, setCategory] = useState('All');
  const [submitting, setSub] = useState(false);

  useEffect(() => {
    if (!user) {
      toast.error('Please sign in to book');
      navigate('/login');
      return;
    }
    // Block admin from booking
    if (user.role === 'admin') return;
    API.get('/services')
      .then(({ data }) => {
        setServices(data.services);
        if (initial) setSelected(data.services.filter((s) => s._id === initial));
        setCatalog('ready');
      })
      .catch(() => setCatalog('error'));
  }, [user, navigate, initial]);

  const matches = services.filter(
    (s) =>
      (category === 'All' || category === s.category) &&
      s.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  // Toggle service selection
  const toggleService = (svc) => {
    setSlot('');
    setSelected((prev) =>
      prev.find((s) => s._id === svc._id) ? prev.filter((s) => s._id !== svc._id) : [...prev, svc],
    );
  };

  const totalPrice = selected.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selected.reduce((sum, s) => {
    const mins = parseInt(s.duration);
    return sum + (isNaN(mins) ? 0 : mins);
  }, 0);

  const goStep = (n) => {
    if (n === 2 && selected.length === 0) {
      toast.error('Please select at least one service');
      return;
    }
    if (n === 3) {
      if (!date) {
        toast.error('Please pick a date');
        return;
      }
      if (!slot) {
        toast.error('Please select a time slot');
        return;
      }
    }
    setStep(n);
    window.scrollTo(0, 0);
  };

  const confirm = async () => {
    if (submitting) return;
    setSub(true);
    try {
      const { data } = await API.post('/bookings', {
        serviceIds,
        stylist,
        date,
        timeSlot: slot,
        notes,
      });
      toast.success('Appointment requested with ' + data.booking.stylist);
      navigate('/my-bookings');
    } catch (err) {
      if (err.response?.status === 409) {
        setSlot('');
        retry();
        setStep(2);
      }
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSub(false);
    }
  };

  const today = salonDate();

  // Admin blocked screen
  if (user?.role === 'admin') {
    return (
      <div style={{ paddingTop: 80, minHeight: '100vh' }}>
        <div className="page-header">
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px' }}>
            <span className="tag" style={{ color: 'var(--sage)' }}>
              Bookings
            </span>
            <h1>Booking Unavailable</h1>
          </div>
        </div>
        <div style={{ maxWidth: 520, margin: '60px auto', padding: '0 32px', textAlign: 'center' }}>
          <div style={{ background: '#fff', border: '1px solid var(--border)', padding: 48 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🌿</div>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond',serif",
                fontSize: 28,
                color: 'var(--forest)',
                marginBottom: 12,
              }}
            >
              Admin accounts cannot make bookings
            </h2>
            <p style={{ color: 'var(--muted)', marginBottom: 28, lineHeight: 1.8 }}>
              As the salon owner, you manage bookings from the dashboard. Client bookings are made
              through customer accounts.
            </p>
            <Link to="/admin" className="btn btn-primary">
              Go to Dashboard
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="page-header">
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px' }}>
          <span className="tag" style={{ color: 'var(--sage)' }}>
            Appointments
          </span>
          <h1>Book an appointment</h1>
          <p>Choose your services, then select a stylist and start time.</p>
        </div>
      </div>

      {/* Steps bar */}
      <div className="bk-steps-bar">
        {[
          ['1', 'Services'],
          ['2', 'Schedule'],
          ['3', 'Confirm'],
        ].map(([n, lbl], i) => (
          <div
            key={n}
            className={`bk-step ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : ''}`}
          >
            <div className="bk-sn">{step > i + 1 ? '✓' : n}</div>
            <span>{lbl}</span>
            {i < 2 && <div className="bk-step-line" />}
          </div>
        ))}
      </div>

      <div className="bk-layout">
        <div className="bk-main">
          {/* STEP 1 — Multi-select services */}
          {step === 1 && (
            <div className="bk-panel fade-up">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <h2 style={{ marginBottom: 0 }}>Select Services</h2>
                {selected.length > 0 && (
                  <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>
                    {selected.length} selected · Rs.{totalPrice}
                  </span>
                )}
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
                You can select multiple services for a single appointment.
              </p>

              {catalog === 'loading' && <p role="status">Loading services…</p>}
              {catalog === 'error' && (
                <p role="alert">
                  Could not load services.{' '}
                  <button onClick={() => window.location.reload()}>Retry</button>
                </p>
              )}
              {catalog === 'ready' && !services.length && (
                <p>No services are currently available.</p>
              )}
              {selected.length > 0 && (
                <div className="chosen" aria-label="Selected services">
                  {selected.map((s) => (
                    <button
                      key={s._id}
                      aria-label={'Remove ' + s.name}
                      onClick={() => toggleService(s)}
                    >
                      {s.name} <span aria-hidden="true">×</span>
                    </button>
                  ))}
                </div>
              )}
              <input
                className="service-search"
                aria-label="Search services"
                type="search"
                placeholder="Search services"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="categories" aria-label="Service categories">
                {['All', ...new Set(services.map((s) => s.category))].map((c) => (
                  <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
                    {c}
                  </button>
                ))}
              </div>
              {catalog === 'ready' && services.length > 0 && !matches.length && (
                <p role="status">
                  No matches.{' '}
                  <button
                    className="clear-search"
                    onClick={() => {
                      setCategory('All');
                      setQuery('');
                    }}
                  >
                    Clear filters
                  </button>
                </p>
              )}
              <div className="svc-list">
                {matches.map((s) => {
                  const isSel = selected.find((x) => x._id === s._id);
                  return (
                    <button
                      key={s._id}
                      aria-pressed={Boolean(isSel)}
                      className={`svc-row ${isSel ? 'sel' : ''}`}
                      onClick={() => toggleService(s)}
                    >
                      <div className="sr-left">
                        <div className={`svc-check ${isSel ? 'checked' : ''}`}>
                          {isSel ? '✓' : '+'}
                        </div>

                        <div>
                          <span className="sr-name">{s.name}</span>
                          <span className="sr-dur">
                            {s.duration} · {s.category}
                          </span>
                        </div>
                      </div>
                      <span className="sr-price">Rs.{s.price}</span>
                    </button>
                  );
                })}
              </div>

              <div className="step-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => goStep(2)}
                  disabled={selected.length === 0}
                >
                  Continue {selected.length > 0 && ' · Rs. ' + totalPrice.toLocaleString('en-US')}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 — Date, stylist, slot */}
          {step === 2 && (
            <div className="bk-panel fade-up">
              <h2>Choose Date & Time</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>Preferred Stylist</label>
                  <select
                    value={stylist}
                    aria-label="Preferred stylist"
                    onChange={(e) => {
                      setSlot('');
                      setStylist(e.target.value);
                    }}
                  >
                    {STYLISTS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Appointment Date</label>
                  <input
                    type="date"
                    value={date}
                    min={today}
                    aria-label="Appointment date"
                    onChange={(e) => {
                      setSlot('');
                      setDate(e.target.value);
                    }}
                  />
                </div>
              </div>

              {date && (
                <div className="slots-wrap">
                  <label className="slots-lbl">Start times · Sri Lanka · {totalDuration} min</label>
                  {loadingSlots ? (
                    <p className="loading">Loading slots…</p>
                  ) : error ? (
                    <p role="alert">
                      {error} <button onClick={retry}>Retry</button>
                    </p>
                  ) : !slots.length ? (
                    <p role="status">
                      No times fit this visit. Try another day, stylist or shorter selection.
                    </p>
                  ) : (
                    <div className="slot-grid">
                      {slots.map((s) => (
                        <button
                          key={s}
                          className={slot === s ? 'slot-btn picked' : 'slot-btn'}
                          aria-pressed={slot === s}
                          onClick={() => setSlot(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="form-group">
                <label>Special Requests (Optional)</label>
                <textarea
                  aria-label="Special requests"
                  maxLength={500}
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies, preferences, or special requests…"
                />
              </div>
              <div className="step-actions">
                <button className="btn btn-outline" onClick={() => goStep(1)}>
                  Back
                </button>
                <button
                  className="btn btn-primary"
                  disabled={!slots.includes(slot)}
                  onClick={() => goStep(3)}
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Confirm */}
          {step === 3 && (
            <div className="bk-panel fade-up">
              <h2>Confirm Your Booking</h2>
              <div className="confirm-box">
                <div className="confirm-hd">
                  <span>✦</span>
                  <h3>Appointment Summary</h3>
                </div>
                <div className="confirm-rows">
                  {/* List each selected service */}
                  <div
                    className="confirm-row"
                    style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}
                  >
                    <span>Services ({selected.length})</span>
                    {selected.map((s) => (
                      <div
                        key={s._id}
                        style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}
                      >
                        <strong style={{ fontSize: 13 }}>{s.name}</strong>
                        <span style={{ color: 'var(--green)', fontWeight: 600, fontSize: 13 }}>
                          Rs.{s.price}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="confirm-row">
                    <span>Stylist</span>
                    <strong>{stylist}</strong>
                  </div>
                  <div className="confirm-row">
                    <span>Date</span>
                    <strong>
                      {new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </strong>
                  </div>
                  <div className="confirm-row">
                    <span>Time</span>
                    <strong>{slot}</strong>
                  </div>
                  {totalDuration > 0 && (
                    <div className="confirm-row">
                      <span>Est. Duration</span>
                      <strong>{totalDuration} min</strong>
                    </div>
                  )}
                  {notes && (
                    <div className="confirm-row">
                      <span>Notes</span>
                      <strong>{notes}</strong>
                    </div>
                  )}
                  <div className="confirm-row total">
                    <span>Total Price</span>
                    <strong>Rs.{totalPrice}</strong>
                  </div>
                </div>
                <div className="confirm-client">
                  <p>
                    Client: <strong>{user?.name}</strong>
                  </p>
                  <p>
                    Email: <strong>{user?.email}</strong>
                  </p>
                </div>
              </div>
              <div className="step-actions">
                <button className="btn btn-outline" onClick={() => goStep(2)}>
                  Back
                </button>
                <button className="btn btn-success" onClick={confirm} disabled={submitting}>
                  {submitting ? 'Booking…' : 'Request appointment'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR — shows all selected */}
        {selected.length > 0 && (
          <div className="bk-sidebar">
            <h4>Your Selection</h4>
            <p aria-live="polite">{totalDuration} min · One visit</p>
            {selected.map((s) => (
              <div key={s._id} className="sb-row">
                <span>{s.name}</span>
                <strong>Rs.{s.price}</strong>
              </div>
            ))}
            {stylist && (
              <div className="sb-row">
                <span>Stylist</span>
                <strong>{stylist}</strong>
              </div>
            )}
            {date && (
              <div className="sb-row">
                <span>Date</span>
                <strong>{new Date(date + 'T12:00:00').toLocaleDateString()}</strong>
              </div>
            )}
            {slot && (
              <div className="sb-row">
                <span>Time</span>
                <strong>{slot}</strong>
              </div>
            )}
            <div className="sb-price">
              <span>
                {selected.length} service{selected.length > 1 ? 's' : ''}
              </span>
              <span className="sb-amt">Rs.{totalPrice}</span>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Booking;
