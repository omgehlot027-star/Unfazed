import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { usePractice } from '../../context/PracticeContext';

export default function Login() {
  const { login, register } = useAuth();
  const { notify } = usePractice();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'therapist',
    city: 'Bengaluru',
    languages: 'English, Hindi',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(email, password);
      notify(`Welcome back, ${data?.therapist?.name || 'User'}!`);
      navigate(data?.therapist?.role === 'client' ? '/portal' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Could not log in. Please check your email and password.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignupSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name: signupForm.name,
        email: signupForm.email,
        password: signupForm.password,
        role: signupForm.role,
        city: signupForm.city,
        languages: signupForm.languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await register(payload);
      notify(`Account created for ${signupForm.name}!`);
      navigate(signupForm.role === 'client' ? '/portal' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Could not create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container container-xs page-section">
      <div className="card p-7 stack-md">
        <div className="flex items-center justify-between gap-2">
          <div className="role-switch" style={{ width: '100%' }}>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`role-switch-btn flex-1 ${mode === 'login' ? 'is-active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            >
              <LogIn className="icon-xs" /> Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`role-switch-btn flex-1 ${mode === 'signup' ? 'is-active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            >
              <UserPlus className="icon-xs" /> New User Sign up
            </button>
          </div>
        </div>

        {mode === 'login' ? (
          <>
            <div>
              <h1 className="page-title" style={{ fontSize: '1.85rem' }}>
                Welcome back
              </h1>
              <p className="text-sm muted-text mt-1">
                Sign in with your email and password to access your account.
              </p>
            </div>

            {error && <div className="banner banner-clay">{error}</div>}

            <form onSubmit={handleLoginSubmit} className="stack-sm">
              <div className="field-group">
                <label className="field-label" htmlFor="login-email">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="you@example.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input input-warm"
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="login-password">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input input-warm"
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--ink-muted)',
                      display: 'flex',
                    }}
                  >
                    {showPassword ? <EyeOff className="icon-sm" /> : <Eye className="icon-sm" />}
                  </button>
                </div>
              </div>

              <Button type="submit" fullWidth size="lg" disabled={submitting}>
                {submitting ? 'Logging in…' : 'Log in'}
                <ArrowRight className="icon-sm" />
              </Button>
            </form>

            <p className="text-center text-xs muted-text divider-top">
              New to Unfazed?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--sage)',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Create a new account
              </button>
            </p>
          </>
        ) : (
          <>
            <div>
              <h1 className="page-title" style={{ fontSize: '1.85rem' }}>
                Create your account
              </h1>
              <p className="text-sm muted-text mt-1">
                Join Unfazed as a therapist or client in less than a minute.
              </p>
            </div>

            {error && <div className="banner banner-clay">{error}</div>}

            <form onSubmit={handleSignupSubmit} className="stack-sm">
              <div className="field-group">
                <span className="field-label">I am joining as a</span>
                <div className="grid grid-sm-2" style={{ gap: '0.5rem' }}>
                  {[
                    { id: 'therapist', label: 'Therapist' },
                    { id: 'client', label: 'Client' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSignupForm({ ...signupForm, role: r.id })}
                      className={`slot-btn ${signupForm.role === r.id ? 'is-active' : ''}`}
                      style={
                        signupForm.role === r.id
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
                <label className="field-label" htmlFor="su-name">
                  Full Name
                </label>
                <input
                  id="su-name"
                  required
                  placeholder={signupForm.role === 'therapist' ? 'Dr. Meera Iyer' : 'Aarav Mehta'}
                  value={signupForm.name}
                  onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                  className="input input-warm"
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="su-email">
                  Email Address
                </label>
                <input
                  id="su-email"
                  type="email"
                  required
                  placeholder="you@example.in"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  className="input input-warm"
                />
              </div>

              <div className="grid grid-sm-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="su-city">
                    City
                  </label>
                  <input
                    id="su-city"
                    value={signupForm.city}
                    onChange={(e) => setSignupForm({ ...signupForm, city: e.target.value })}
                    className="input input-warm"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="su-lang">
                    Languages
                  </label>
                  <input
                    id="su-lang"
                    value={signupForm.languages}
                    onChange={(e) => setSignupForm({ ...signupForm, languages: e.target.value })}
                    className="input input-warm"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="su-pass">
                  Password (min 6 characters)
                </label>
                <input
                  id="su-pass"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Create a password"
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                  className="input input-warm"
                />
              </div>

              <Button type="submit" fullWidth size="lg" disabled={submitting}>
                {submitting ? 'Creating account…' : 'Sign up & Continue'}
                <ArrowRight className="icon-sm" />
              </Button>
            </form>

            <p className="text-center text-xs muted-text divider-top">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--sage)',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Log in here
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
