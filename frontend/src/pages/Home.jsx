import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import Footer from '../components/Footer';
import './Home.css';

const TEAM = [
  { name: 'Hemamali', role: 'Founder & Creative Director', spec: 'Bridal & Color Specialist' },
  { name: 'Wageesha', role: 'Senior Stylist', spec: 'Hair Cutting Expert' },
  { name: 'Nishadi', role: 'Skincare Specialist', spec: 'Facials & Treatments' },
  { name: 'Rasula', role: 'Nail Technician', spec: 'Nail Art & Extensions' },
];

import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Clock3,
  CalendarDays,
  ChevronDown,
  Scissors,
  Flower2,
  Paintbrush,
  Gem,
  Leaf,
  Sun,
  Droplets,
  Hand,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const symbols = {
  Hair: Scissors,
  Bridal: Gem,
  Body: Leaf,
  Face: Sun,
  Skin: Droplets,
  Nails: Hand,
  Makeup: Paintbrush,
};
export default function Home() {
  const { user } = useAuth();
  const admin = user?.role === 'admin';
  const [slide, setSlide] = useState(0);
  const [services, setServices] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [category, setCategory] = useState('All');
  useEffect(() => {
    let live = true;
    API.get('/services')
      .then(({ data }) => {
        if (live) setServices(data.services);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [attempt]);
  const categories = ['All', ...new Set(services?.map((s) => s.category))];
  return (
    <div className="salon">
      <section className="intro" aria-label="Salon Abeela">
        <img
          className="salon-photo"
          src={slide ? '/images/img2.jpg' : '/images/img1.jpg'}
          alt={slide ? 'Salon styling tools' : 'Styling stations inside the salon'}
        />
        <div className="limit intro-copy">
          <p className="kicker">
            <MapPin size={16} /> Anuradhapura, Sri Lanka
          </p>
          <h1>
            A little time
            <br />
            <em>for yourself.</em>
          </h1>
          <p className="lede">
            Hair, skin, nails and bridal beauty, all in one place. Choose your services and book a
            visit with our team.
          </p>
          <div className="hero-actions">
            <Link className="salon-cta" to={admin ? '/admin' : '/booking'}>
              {admin ? 'Open dashboard' : 'Book an appointment'}
              <ArrowUpRight size={19} />
            </Link>
            <a href="#services">
              View services
              <ChevronDown size={17} />
            </a>
          </div>
        </div>
        <div className="limit photo-controls">
          <span aria-live="polite">0{slide + 1}</span>
          <span className="progress">
            <i style={{ marginLeft: slide ? '50%' : 0 }} />
          </span>
          02
          <div>
            <button onClick={() => setSlide(1 - slide)} aria-label="Previous photo">
              <ArrowLeft />
            </button>
            <button onClick={() => setSlide(1 - slide)} aria-label="Next photo">
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <section id="services" className="limit block">
        <p className="kicker">Service menu</p>
        <div className="section-line">
          <h2>Our services</h2>
          <span>Prices in LKR</span>
        </div>
        {failed ? (
          <p role="alert">
            Services could not load.{' '}
            <button
              className="retry"
              onClick={() => {
                setFailed(false);
                setAttempt((a) => a + 1);
              }}
            >
              Try again
            </button>
          </p>
        ) : services === null ? (
          <p role="status">Loading services…</p>
        ) : services.length === 0 ? (
          <p>No services are currently listed.</p>
        ) : (
          <>
            <div className="salon-filters">
              {categories.map((c) => (
                <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div className="menu-grid">
              {services
                .filter((s) => category === 'All' || s.category === category)
                .map((s) => {
                  const Icon = symbols[s.category] || Flower2;
                  return (
                    <Link
                      className="menu-item"
                      key={s._id}
                      to={admin ? '/admin' : '/booking?service=' + s._id}
                    >
                      <i>
                        <Icon size={23} strokeWidth={1.5} />
                      </i>
                      <div>
                        <h3>{s.name}</h3>
                        <span>
                          {s.duration} · {s.category}
                        </span>
                      </div>
                      <strong>Rs. {s.price.toLocaleString('en-US')}</strong>
                      <ArrowUpRight size={18} />
                    </Link>
                  );
                })}
            </div>
          </>
        )}
      </section>
      <section id="about" className="story">
        <div className="limit block">
          <img loading="lazy" src="/images/img2.jpg" alt="Scissors, brushes and hair clippers" />
          <div>
            <p className="kicker">Since 2018</p>
            <h2>Meet the team</h2>
            <p>
              Hemamali opened Salon Abeela in Anuradhapura in 2018. Get to know the people behind
              your next visit.
            </p>
            {TEAM.map((m) => (
              <div key={m.name} className="team-line">
                <h3 title={m.role}>{m.name}</h3>
                <span>{m.spec}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="contact" className="limit block visit">
        <div>
          <p className="kicker">Plan your visit</p>
          <h2>Salon Abeela</h2>
          <p>
            <MapPin /> Anuradhapura, Sri Lanka
          </p>
          <Link className="salon-cta" to={admin ? '/admin' : '/booking'}>
            <CalendarDays size={18} />
            {admin ? 'Open dashboard' : 'Book an appointment'}
          </Link>
        </div>
        <div>
          <h3>
            <Clock3 size={21} /> Opening hours
          </h3>
          {[
            ['Monday – Friday', '9 am – 7 pm'],
            ['Saturday', '9 am – 6 pm'],
            ['Sunday', '10 am – 4 pm'],
          ].map(([day, time]) => (
            <div className="team-line" key={day}>
              {day}
              <span>{time}</span>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}
