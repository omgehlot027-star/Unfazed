import React, { createContext, useContext, useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';
import { DEMO_THERAPIST, DEMO_TIERS } from '../utils/demoData';

const AuthContext = createContext(null);

const ACCOUNTS_KEY = 'unfazed_local_accounts';
const SESSION_KEY = 'unfazed_active_user';

function buildEntitlementsFromConfig(tierKey, activeClientsCount = 4) {
  const tier = DEMO_TIERS.find((t) => t.tierKey === tierKey) || DEMO_TIERS[1];
  return {
    tierKey: tier.tierKey,
    displayName: tier.displayName,
    monthlyPriceInr: tier.monthlyPriceInr,
    platformFeePercent: tier.platformFeePercent,
    caps: tier.caps,
    usage: { activeClients: activeClientsCount },
    features: tier.features,
    availableTiers: DEMO_TIERS,
  };
}

function getLocalAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

export function AuthProvider({ children }) {
  const [therapist, setTherapist] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : DEMO_THERAPIST;
    } catch {
      return DEMO_THERAPIST;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem(SESSION_KEY) || localStorage.getItem('unfazed_token'));
  });
  const [entitlements, setEntitlements] = useState(() =>
    buildEntitlementsFromConfig(therapist?.subscriptionTier || 'growth', 4)
  );
  const [loading, setLoading] = useState(true);
  const [upgradePrompt, setUpgradePrompt] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('unfazed_token');
    if (!token) {
      setLoading(false);
      return;
    }

    axiosInstance
      .get('/auth/me')
      .then((res) => {
        if (res.data?.therapist) {
          setTherapist(res.data.therapist);
          setEntitlements(res.data.entitlements);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        // Keep saved local session if API is unreachable
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    try {
      const res = await axiosInstance.post('/auth/login', { email, password });
      localStorage.setItem('unfazed_token', res.data.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(res.data.therapist));
      setTherapist(res.data.therapist);
      setEntitlements(res.data.entitlements);
      setIsAuthenticated(true);
      return res.data;
    } catch (err) {
      // Authenticate against locally registered accounts or primary practitioner account
      const accounts = getLocalAccounts();
      const matched = accounts.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
      );

      if (matched) {
        const { password: _pw, ...profile } = matched;
        localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
        setTherapist(profile);
        setEntitlements(buildEntitlementsFromConfig(profile.subscriptionTier || 'growth', 4));
        setIsAuthenticated(true);
        return { therapist: profile };
      }

      if (
        email.trim().toLowerCase() === DEMO_THERAPIST.email.toLowerCase() &&
        password === 'unfazed123'
      ) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(DEMO_THERAPIST));
        setTherapist(DEMO_THERAPIST);
        setEntitlements(buildEntitlementsFromConfig(DEMO_THERAPIST.subscriptionTier, 4));
        setIsAuthenticated(true);
        return { therapist: DEMO_THERAPIST };
      }

      throw new Error(
        err.response?.data?.message || 'Invalid email or password. Please check your credentials or sign up.'
      );
    }
  }

  async function register(payload) {
    try {
      const res = await axiosInstance.post('/auth/register', payload);
      localStorage.setItem('unfazed_token', res.data.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(res.data.therapist));
      setTherapist(res.data.therapist);
      setEntitlements(res.data.entitlements);
      setIsAuthenticated(true);
      return res.data;
    } catch {
      const slug =
        payload.name
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-') || `user-${Date.now()}`;

      const accounts = getLocalAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === payload.email.trim().toLowerCase())) {
        throw new Error('An account with this email already exists. Please log in instead.');
      }

      const newProfile = {
        ...DEMO_THERAPIST,
        _id: `usr_${Date.now()}`,
        name: payload.name,
        email: payload.email.trim(),
        city: payload.city || 'Bengaluru',
        languages: payload.languages?.length ? payload.languages : ['English', 'Hindi'],
        role: payload.role || 'therapist',
        slug,
        subscriptionTier: payload.subscriptionTier || 'growth',
      };

      saveLocalAccounts([...accounts, { ...newProfile, password: payload.password }]);
      localStorage.setItem(SESSION_KEY, JSON.stringify(newProfile));
      setTherapist(newProfile);
      setEntitlements(buildEntitlementsFromConfig(newProfile.subscriptionTier, 4));
      setIsAuthenticated(true);
      return { therapist: newProfile };
    }
  }

  function logout() {
    localStorage.removeItem('unfazed_token');
    localStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
    setTherapist(DEMO_THERAPIST);
  }

  async function switchTier(tierKey) {
    if (localStorage.getItem('unfazed_token')) {
      try {
        const res = await axiosInstance.patch('/auth/tier', { tierKey });
        setTherapist(res.data.therapist);
        setEntitlements(res.data.entitlements);
        return;
      } catch {
        // continue with local update
      }
    }
    setTherapist((prev) => {
      const updated = { ...prev, subscriptionTier: tierKey };
      if (localStorage.getItem(SESSION_KEY)) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      }
      return updated;
    });
    setEntitlements((prev) =>
      buildEntitlementsFromConfig(tierKey, prev?.usage?.activeClients ?? 4)
    );
  }

  return (
    <AuthContext.Provider
      value={{
        therapist,
        setTherapist,
        isAuthenticated,
        entitlements,
        loading,
        login,
        register,
        logout,
        switchTier,
        upgradePrompt,
        setUpgradePrompt,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
