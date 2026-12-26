import React, { lazy, Suspense } from 'react';
import EventPageSkeleton from './components/EventPageSkeleton';
import ReactDOM from 'react-dom/client';
import './index.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const EventLanding = lazy(() => import('./pages/EventLanding'));
const RegisterForm = lazy(() => import('./pages/RegisterForm'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminCreateEvent = lazy(() => import('./pages/AdminCreateEvent'));
const ThankYouPage = lazy(() => import('./pages/ThankYouAndFailurePages').then(module => ({ default: module.ThankYouPage })));
const PaymentFailedPage = lazy(() => import('./pages/ThankYouAndFailurePages').then(module => ({ default: module.PaymentFailedPage })));

const ConferenceLandingPage = lazy(() => import('./pages/landing/ConferenceLandingPage'));
const SFXLandingPage = lazy(() => import('./pages/landing/SFXLandingPage'));
const SFXOnlineDemoPage = lazy(() => import('./pages/landing/SFXOnlineDemoPage'));
import { ConfiguredEventRoute } from './components/CustomEventPage';
const FeeReceipt = lazy(() => import('./pages/FeeReceipt'));
const MRVMUNRegistration = lazy(() => import('./pages/MRVMUNRegistration'));
const MRVMUNDelegationRegistration = lazy(() => import('./pages/MRVMUNDelegationRegistration'));
const PGDMHRConclave = lazy(() => import('./pages/landing/PGDMHRConclave'));
const PGDMAlumniMeet = lazy(() => import('./pages/landing/PGDMALUMNIMEET'));

// Existing tabs can reference an old lazy chunk after a deployment.
window.addEventListener('vite:preloadError', event => {
  event.preventDefault();
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<EventPageSkeleton />}><Routes>
        <Route path="/" element={<EventLanding />} />
        <Route path="/register/:eventId" element={<RegisterForm />} />
        <Route path="/thank-you" element={<ThankYouPage />} />
        <Route path="/receipt" element={<FeeReceipt />} />
        <Route path="/payment-failed" element={<PaymentFailedPage />} />
        <Route path="/not-found" element={<NotFoundPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/create-event" element={<AdminCreateEvent />} />

        {/* SFX Seminar Explicit Route */}
        <Route path="/imm-sfx-seminar" element={<ConfiguredEventRoute slug="imm-sfx-seminar"><SFXLandingPage /></ConfiguredEventRoute>} />
        <Route path="/imm-sfx-onlinedemo" element={<ConfiguredEventRoute slug="imm-sfx-onlinedemo"><SFXOnlineDemoPage /></ConfiguredEventRoute>} />

        {/* MRV MUN Registration Routes */}
        <Route path="/mrv-mun" element={<ConfiguredEventRoute slug="mrv-mun"><MRVMUNRegistration /></ConfiguredEventRoute>} />
        <Route path="/mrv-mun-delegation" element={<ConfiguredEventRoute slug="mrv-mun-delegation"><MRVMUNDelegationRegistration /></ConfiguredEventRoute>} />
        <Route path="/mrv-mun-school-delegation" element={<ConfiguredEventRoute slug="mrv-mun-delegation"><MRVMUNDelegationRegistration /></ConfiguredEventRoute>} />

        {/* National HR Conclave 2026 Route */}
        <Route path="/pgdm-hr-conclave" element={<ConfiguredEventRoute slug="pgdm-hr-conclave"><PGDMHRConclave /></ConfiguredEventRoute>} />

        {/* PGDM Alumni Meet Route */}
        <Route path="/pgdm-alumni-meet" element={<ConfiguredEventRoute slug="pgdm-alumni-meet"><PGDMAlumniMeet /></ConfiguredEventRoute>} />

        {/* Important: Catch-all slug route should go LAST */}
        <Route path="/:slug" element={<ConferenceLandingPage />} />
        <Route path="/conference-landing" element={<ConferenceLandingPage />} />
      </Routes></Suspense>
    </BrowserRouter>
  </React.StrictMode>,
);
