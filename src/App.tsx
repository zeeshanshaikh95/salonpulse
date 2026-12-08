import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { AppGuard, PortalGuard } from './auth/Guards';
import { SalonProvider } from './store';
import { ToastViewport } from './components/ui';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { BookingPage } from './pages/BookingPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/app/DashboardPage';
import { CalendarPage } from './pages/app/CalendarPage';
import { FrontDeskPage } from './pages/app/FrontDeskPage';
import { ClientsPage } from './pages/app/ClientsPage';
import { PosPage } from './pages/app/PosPage';
import { ServicesPage } from './pages/app/ServicesPage';
import { TeamPage } from './pages/app/TeamPage';
import { InventoryPage } from './pages/app/InventoryPage';
import { MarketingPage } from './pages/app/MarketingPage';
import { MembershipsPage } from './pages/app/MembershipsPage';
import { GiftCardsPage } from './pages/app/GiftCardsPage';
import { ReportsPage } from './pages/app/ReportsPage';
import { PayrollPage } from './pages/app/PayrollPage';
import { SettingsPage } from './pages/app/SettingsPage';
import { Logo } from './components/ui';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const titles: Record<string, string> = {
      '/': 'SalonPulse — The operating system for modern salons',
      '/login': 'Sign in · SalonPulse',
      '/signup': 'Create your salon · SalonPulse',
      '/book': 'Book an appointment · The Gilded Room',
      '/portal': 'Your space · The Gilded Room',
      '/app': 'Home · SalonPulse',
      '/app/calendar': 'Calendar · SalonPulse',
      '/app/front-desk': 'Front desk · SalonPulse',
      '/app/clients': 'Clients · SalonPulse',
      '/app/pos': 'Checkout · SalonPulse',
      '/app/services': 'Services · SalonPulse',
      '/app/team': 'Team · SalonPulse',
      '/app/inventory': 'Stock · SalonPulse',
      '/app/marketing': 'Messages & offers · SalonPulse',
      '/app/memberships': 'Memberships · SalonPulse',
      '/app/gift-cards': 'Gift cards · SalonPulse',
      '/app/reports': 'Reports · SalonPulse',
      '/app/payroll': 'Payroll · SalonPulse',
      '/app/settings': 'Settings · SalonPulse',
    };
    document.title = titles[pathname] ?? 'SalonPulse';
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="notfound-page">
      <Logo />
      <span className="eyebrow">404</span>
      <h1 className="display">This page is off the floor.</h1>
      <p>It may have moved, or it never existed. Let’s get you back to somewhere useful.</p>
      <div>
        <a className="btn btn-primary" href="/">Back to SalonPulse</a>
        <a className="btn btn-outline" href="/app">Open the workspace</a>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SalonProvider>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<LoginPage initialMode="signup" />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/portal" element={<PortalGuard><ClientPortalPage /></PortalGuard>} />
            <Route path="/app" element={<AppGuard><AppShell /></AppGuard>}>
              <Route index element={<DashboardPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="front-desk" element={<FrontDeskPage />} />
              <Route path="clients" element={<ClientsPage />} />
              <Route path="pos" element={<PosPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="team" element={<TeamPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="marketing" element={<MarketingPage />} />
              <Route path="memberships" element={<MembershipsPage />} />
              <Route path="gift-cards" element={<GiftCardsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="payroll" element={<PayrollPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="/app/*" element={<Navigate to="/app" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastViewport />
        </SalonProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
