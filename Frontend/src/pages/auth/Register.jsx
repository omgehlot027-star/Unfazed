import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { usePractice } from '../../context/PracticeContext';

export default function Register() {
  const { register } = useAuth();
  const { notify } = usePractice();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'therapist',
    city: 'Bengaluru',
    languages: 'English, Hindi',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
      city: form.city,
      languages: form.languages
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      await register(payload);
      notify(`Welcome to Unfazed, ${form.name}!`);
      navigate(form.role === 'client' ? '/portal' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container container-xs page-section">
      <div className="card p-7 stack-md">
        <div>
          <p className="eyebrow eyebrow-clay">Get Started</p>
          <h1 className="page-title">Create your account</h1>
          <p className="text-sm muted-text mt-1">
            Set up your Unfazed profile for online therapy and appointments.
          </p>
        </div>

        {error && <div className="banner banner-clay">{error}</div>}

        <form onSubmit={handleSubmit} className="stack-sm">
          <div className="field-group">
            <span className="field-label">I am signing up as a</span>
            <div className="grid grid-sm-2" style={{ gap: '0.5rem' }}>
              {[
                { id: 'therapist', label: 'Therapist' },
                { id: 'client', label: 'Client' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.id })}
                  className={`slot-btn ${form.role === r.id ? 'is-active' : ''}`}
                  style={
                    form.role === r.id
                      ? {
                          background: 'var(--sage-soft)',
                          borderColor: 'var(--sage)',
                          color: 'var(--sage-deep)',
                        }
                      : {}
                  }
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="reg-name">
              Full Name
            </label>
            <input
              id="reg-name"
              required
              placeholder={form.role === 'therapist' ? 'Dr. Meera Iyer' : 'Aarav Mehta'}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input input-warm"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="reg-email">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              placeholder="you@example.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input input-warm"
            />
          </div>

          <div className="grid grid-sm-2">
            <div className="field-group">
              <label className="field-label" htmlFor="reg-city">
                City
              </label>
              <input
                id="reg-city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input input-warm"
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="reg-lang">
                Languages
              </label>
              <input
                id="reg-lang"
                value={form.languages}
                onChange={(e) => setForm({ ...form, languages: e.target.value })}
                className="input input-warm"
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="reg-pass">
              Password (min 6 characters)
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={6}
              placeholder="Create a password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input input-warm"
            />
          </div>

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create Account'}
            <ArrowRight className="icon-sm" />
          </Button>
        </form>

        <p className="text-center text-xs muted-text divider-top">
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--sage)', fontWeight: 700 }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
