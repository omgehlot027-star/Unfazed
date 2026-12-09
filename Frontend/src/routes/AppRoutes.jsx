import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import BookingPage from '../pages/client/BookingPage';
import ClientPortal from '../pages/client/ClientPortal';
import Payment from '../pages/client/Payment';
import Dashboard from '../pages/therapist/Dashboard';
import Clients from '../pages/therapist/Clients';
import Schedule from '../pages/therapist/Schedule';
import Notes from '../pages/therapist/Notes';
import Analytics from '../pages/therapist/Analytics';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/portal" element={<ClientPortal />} />
      <Route path="/payment" element={<Payment />} />

      {/* Therapist Dashboard */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard/clients" element={<Clients />} />
      <Route path="/dashboard/schedule" element={<Schedule />} />
      <Route path="/dashboard/notes" element={<Notes />} />
      <Route path="/dashboard/analytics" element={<Analytics />} />

      {/* Branded Public Profile Link (e.g., /dr-sharma) */}
      <Route path="/:slug" element={<BookingPage />} />
    </Routes>
  );
}
