import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';
import { Eye, EyeOff } from 'lucide-react';

const Auth = () => {
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const destination = location.state?.booking
    ? '/booking' +
      (location.state.service ? '?service=' + encodeURIComponent(location.state.service) : '')
    : '/';
  const isReg = location.pathname === '/register';
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(isReg ? 'reg' : 'login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    gender: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : destination, { replace: true });
  }, [user, navigate, destination]);

  const ch = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (mode === 'reg' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || (mode === 'reg' && form.password.length < 10))
      e.password = 'Password must be at least 10 characters';
    if (mode === 'reg' && form.password !== form.confirmPassword)
      e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(form.email, form.password);
        toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          gender: form.gender,
        });
        toast.success('Welcome to Salon Abeela!');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-wrap">
        <div className="auth-brand">
          <Link to="/" className="auth-logo">
            <img src="/favicon.svg" width="40" height="40" alt="" /> Salon Abeela
          </Link>
          <h1>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
          <p>
            {location.state?.booking
              ? 'Sign in or register to continue your booking.'
              : mode === 'login'
                ? 'Sign in to manage your appointments'
                : 'Join our beauty community today'}
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-tabs">
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                setErrors({});
              }}
            >
              Sign In
            </button>
            <button
              className={mode === 'reg' ? 'active' : ''}
              onClick={() => {
                setMode('reg');
                setErrors({});
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={submit}>
            {mode === 'reg' && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={ch}
                    placeholder="Namal Rajapaksha"
                    className={errors.name ? 'input-err' : ''}
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="phone">Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      value={form.phone}
                      onChange={ch}
                      placeholder="+94 77 123 4567"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="gender">Gender</label>
                    <select id="gender" name="gender" value={form.gender} onChange={ch}>
                      <option value="">Select</option>
                      <option>Female</option>
                      <option>Male</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={form.email}
                onChange={ch}
                placeholder="you@email.com"
                className={errors.email ? 'input-err' : ''}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <button
                type="button"
                className="toggle-password"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              <input
                type={visible ? 'text' : 'password'}
                id="password"
                name="password"
                value={form.password}
                onChange={ch}
                placeholder="••••••••"
                className={errors.password ? 'input-err' : ''}
              />
              {mode === 'reg' && <small>Use at least 10 characters.</small>}
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            {mode === 'reg' && (
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <input
                  type={visible ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={ch}
                  placeholder="••••••••"
                  className={errors.confirmPassword ? 'input-err' : ''}
                />
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>
            )}

            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
