import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  BellRing,
  Boxes,
  CalendarDays,
  CalendarPlus,
  ChartBar,
  Check,
  ChevronDown,
  Command,
  CreditCard,
  Download,
  Gift,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  Menu,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  WalletCards,
  X,
  Zap,
  Scissors,
  UserCog,
  CircleUserRound,
} from 'lucide-react';
import { useSalon } from '../store';
import { useAuth } from '../auth/AuthProvider';
import { longDate, TODAY, initials } from '../lib';
import { Avatar, Logo } from './ui';
import { NewAppointmentModal } from './NewAppointmentModal';
import { HelpCenter } from './HelpCenter';
import { WelcomeTour } from './WelcomeTour';
import { SaveAndExitModal } from './SaveAndExitModal';
import { DownloadBackupButton, RestoreBackupButton } from './WorkspaceBackup';

const groups = [
  {
    label: 'Workspace',
    items: [
      { to: '/app', label: 'Home', icon: LayoutDashboard, end: true, roles: ['owner', 'manager', 'stylist'] },
      { to: '/app/calendar', label: 'Calendar', icon: CalendarDays, roles: ['owner', 'manager', 'stylist'] },
      { to: '/app/front-desk', label: 'Front desk', icon: BellRing, badge: '3', roles: ['owner', 'manager', 'stylist'] },
      { to: '/app/pos', label: 'Checkout', icon: CreditCard, roles: ['owner', 'manager', 'stylist'] },
    ],
  },
  {
    label: 'Clients & messages',
    items: [
      { to: '/app/clients', label: 'Clients', icon: Users, roles: ['owner', 'manager', 'stylist'] },
      { to: '/app/services', label: 'Services', icon: Scissors, roles: ['owner', 'manager', 'stylist'] },
      { to: '/app/marketing', label: 'Messages & offers', icon: Megaphone, roles: ['owner', 'manager'] },
      { to: '/app/memberships', label: 'Memberships', icon: WalletCards, roles: ['owner', 'manager'] },
      { to: '/app/gift-cards', label: 'Gift cards', icon: Gift, roles: ['owner', 'manager'] },
    ],
  },
  {
    label: 'Team & business',
    items: [
      { to: '/app/team', label: 'Team', icon: UserCog, roles: ['owner', 'manager'] },
      { to: '/app/inventory', label: 'Stock', icon: Boxes, badge: '2', roles: ['owner', 'manager', 'stylist'] },
      { to: '/app/payroll', label: 'Payroll', icon: CircleUserRound, roles: ['owner', 'manager'] },
      { to: '/app/reports', label: 'Reports', icon: ChartBar, roles: ['owner', 'manager'] },
      { to: '/app/settings', label: 'Settings', icon: Settings, roles: ['owner', 'manager'] },
    ],
  },
];

const pageNames: Record<string, { title: string; sub: string }> = {
  '/app': { title: 'Home', sub: 'Your day at a glance.' },
  '/app/calendar': { title: 'Calendar', sub: 'All your appointments in one place.' },
  '/app/front-desk': { title: 'Front desk', sub: 'See who has arrived and who is next.' },
  '/app/pos': { title: 'Checkout', sub: 'Take a payment and close the ticket.' },
  '/app/clients': { title: 'Clients', sub: 'Everyone who visits your salon.' },
  '/app/services': { title: 'Services', sub: 'What you offer and what it costs.' },
  '/app/marketing': { title: 'Messages & offers', sub: 'Stay in touch with your clients.' },
  '/app/memberships': { title: 'Memberships', sub: 'Clients who pay you every month.' },
  '/app/gift-cards': { title: 'Gift cards', sub: 'Sell, track and redeem gift cards.' },
  '/app/team': { title: 'Team', sub: 'Schedules, hours and team earnings.' },
  '/app/inventory': { title: 'Stock', sub: 'Products you sell and use every day.' },
  '/app/payroll': { title: 'Payroll', sub: 'Pay your team without the spreadsheet.' },
  '/app/reports': { title: 'Reports', sub: 'How the business is doing, in plain numbers.' },
  '/app/settings': { title: 'Settings', sub: 'Make SalonPulse fit the way you work.' },
};

const commandActions = [
  { label: 'Book an appointment', to: '/app/calendar?new=1', icon: CalendarPlus, roles: ['owner', 'manager', 'stylist'] },
  { label: 'Add a client', to: '/app/clients?new=1', icon: Users, roles: ['owner', 'manager', 'stylist'] },
  { label: 'Send an offer', to: '/app/marketing?new=1', icon: Megaphone, roles: ['owner', 'manager'] },
  { label: 'Take a payment', to: '/app/pos', icon: CreditCard, roles: ['owner', 'manager', 'stylist'] },
  { label: 'Client booking page', to: '/book', icon: CalendarDays, roles: ['owner', 'manager', 'stylist'] },
  { label: 'Client portal', to: '/portal', icon: CircleUserRound, roles: ['owner', 'manager'] },
];

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useAuth();
  const {
    clients,
    notifications,
    markNotificationsRead,
    resetDemo,
    toast,
    downloadWorkspace,
    syncStatus,
    cloudReady,
  } = useSalon();
  const role = auth.role ?? 'owner';
  const displayName = auth.user?.name ?? 'Jordan Lee';
  const displayRole = auth.user?.role ?? 'owner';
  const salonName = auth.user?.salonName ?? 'SalonPulse SoHo';
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);
  const visibleActions = commandActions.filter((action) => !action.roles || action.roles.includes(role));
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [newAppointment, setNewAppointment] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [exitMode, setExitMode] = useState<'signout' | 'leave' | null>(null);
  const [exitFile, setExitFile] = useState<string | null>(null);
  const unread = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    if (location.pathname === '/app') {
      try {
        if (!window.localStorage.getItem('salonpulse:welcome-tour-done')) {
          setTourOpen(true);
        }
      } catch {
        setTourOpen(true);
      }
    }
  }, []);

  const finishTour = () => {
    try {
      window.localStorage.setItem('salonpulse:welcome-tour-done', 'yes');
    } catch {
      // ignore
    }
    setTourOpen(false);
  };

  const requestExit = (mode: 'signout' | 'leave') => {
    const result = downloadWorkspace();
    setExitFile(result.filename);
    setExitMode(mode);
    setHelpOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
    setLocationOpen(false);
  };

  const continueExit = () => {
    const signingOut = exitMode === 'signout';
    if (signingOut) {
      auth.signOut();
      try {
        window.localStorage.removeItem('salonpulse:session');
      } catch {
        // ignore
      }
    }
    setExitMode(null);
    navigate(signingOut ? '/login' : '/');
  };

  const downloadAgain = () => {
    const result = downloadWorkspace();
    setExitFile(result.filename);
    toast('Backup downloaded again. Keep the file somewhere safe.');
  };

  const current = pageNames[location.pathname] ?? {
    title: 'Workspace',
    sub: 'SalonPulse',
  };

  useEffect(() => {
    setMobileOpen(false);
    setQuickOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setLocationOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (role !== 'stylist') return;
    const allowed = new Set([
      '/app',
      '/app/calendar',
      '/app/front-desk',
      '/app/pos',
      '/app/clients',
      '/app/services',
      '/app/inventory',
    ]);
    if (!allowed.has(location.pathname)) navigate('/app', { replace: true });
  }, [role, location.pathname, navigate]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
      if (event.key === 'Escape') {
        setPaletteOpen(false);
        setQuickOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  if (auth.apiEnabled && !auth.isDemo && !cloudReady) {
    return (
      <div className="app-cloud-loading">
        <Logo />
        <span className="auth-loading-line" />
        <b>Loading your salon workspace…</b>
        <span>Fetching your clients, bookings and payments securely.</span>
      </div>
    );
  }

  return (
    <div className={`app-shell${collapsed ? ' collapsed' : ''}`}>
      <aside className={`app-sidebar${mobileOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-head">
          <button
            type="button"
            onClick={() => requestExit('leave')}
            aria-label="Save a backup and go back to the SalonPulse website"
            className="sidebar-brand"
            title="Back to website"
          >
            <Logo light />
          </button>
          <button
            className="sidebar-collapse"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <button
            className="sidebar-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <div className="workspace-switch">
          <span className="workspace-avatar">{initials(salonName).slice(0, 2)}</span>
          <span className="workspace-copy">
            <b>{salonName}</b>
            <em>{auth.isDemo ? 'Demo workspace' : `${displayRole} account`}</em>
          </span>
          <ChevronDown />
        </div>

        <nav className="sidebar-nav" aria-label="Workspace">
          {visibleGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <span className="nav-group-label">{group.label}</span>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon />
                    <span>{item.label}</span>
                    {item.badge && <b className="nav-badge">{item.badge}</b>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <Link to="/book" className="sidebar-book-link">
            <span>
              <CalendarDays />
            </span>
            <span>
              <b>Booking page</b>
              <em>See what clients see</em>
            </span>
            <Plus />
          </Link>
          <button
            className="sidebar-status"
            onClick={() => {
              setOfflineMode((value) => !value);
              toast(offlineMode ? 'Back online. Sync resumed.' : 'Offline mode on. Changes will queue.', 'info');
            }}
          >
            <span className={`status-dot${offlineMode ? ' offline' : ''}`} />
            <span>{offlineMode ? 'Offline — queued' : 'All systems calm'}</span>
          </button>
          <div className="sidebar-user">
            <Avatar name={displayName} color="#E8674A" />
            <span>
              <b>{displayName}</b>
              <em>{displayRole === 'owner' ? 'Owner' : displayRole === 'manager' ? 'Manager' : 'Stylist'}</em>
            </span>
            <button onClick={() => requestExit('signout')} aria-label="Sign out" title="Sign out">
              <LogOut />
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="mobile-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              className="topbar-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </button>
            <div className="topbar-title">
              <span>{current.sub}</span>
              <b>{current.title}</b>
            </div>
          </div>

          <div className="topbar-right">
            <button className="command-search" onClick={() => setPaletteOpen(true)}>
              <Search />
              <span>Search anything</span>
              <kbd>
                <Command size={10} /> K
              </kbd>
            </button>

            <div className="topbar-popover-wrap">
              <button
                className="location-pill"
                onClick={() => {
                  setLocationOpen((value) => !value);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
              >
                <MapPin />
                <span>SoHo</span>
                <ChevronDown />
              </button>
              {locationOpen && (
                <div className="topbar-popover location-popover">
                  <span className="popover-label">Your locations</span>
                  {['SalonPulse SoHo', 'SalonPulse Brooklyn', 'SalonPulse Miami'].map((place, index) => (
                    <button
                      key={place}
                      className={`location-option${index === 0 ? ' active' : ''}`}
                      onClick={() => {
                        setLocationOpen(false);
                        toast(`Switched to ${place}.`);
                      }}
                    >
                      <span className="workspace-avatar small">{place.split(' ')[1]?.slice(0, 2)}</span>
                      <span>
                        <b>{place}</b>
                        <em>{index === 0 ? '118 Prince St' : index === 1 ? '44 Wythe Ave' : '2200 Collins Ave'}</em>
                      </span>
                      {index === 0 && <Check />}
                    </button>
                  ))}
                  <button className="popover-link" onClick={() => navigate('/app/settings')}>
                    <Settings /> Manage locations
                  </button>
                </div>
              )}
            </div>

            <button
              className="topbar-help-btn"
              onClick={() => {
                setHelpOpen(true);
                setNotifOpen(false);
                setProfileOpen(false);
                setLocationOpen(false);
              }}
              aria-label="Open help and guide"
              title="Help and guide"
            >
              <LifeBuoy />
              <span>Help</span>
            </button>

            <div className="topbar-popover-wrap">
              <button
                className="topbar-icon-btn"
                onClick={() => {
                  setNotifOpen((value) => !value);
                  setProfileOpen(false);
                  setLocationOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell />
                {unread > 0 && <span className="notif-dot">{unread}</span>}
              </button>
              {notifOpen && (
                <div className="topbar-popover notif-popover">
                  <div className="popover-head">
                    <div>
                      <b>Notifications</b>
                      <span>{unread} unread</span>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => {
                        markNotificationsRead();
                        toast('All caught up.', 'info');
                      }}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="notif-list">
                    {notifications.map((notification) => (
                      <div
                        className={`notif-item${notification.read ? '' : ' unread'}`}
                        key={notification.id}
                      >
                        <span className={`notif-icon ${notification.tone}`}>
                          {notification.tone === 'warn' ? <Boxes /> : notification.tone === 'pulse' ? <Zap /> : <BellRing />}
                        </span>
                        <span>
                          <b>{notification.title}</b>
                          <em>{notification.detail}</em>
                          <i>{notification.time}</i>
                        </span>
                      </div>
                    ))}
                  </div>
                  <button className="popover-link" onClick={() => navigate('/app/front-desk')}>
                    Open front desk <BellRing />
                  </button>
                </div>
              )}
            </div>

            <div className="topbar-quick">
              <button className="btn btn-primary btn-sm quick-main" onClick={() => setNewAppointment(true)}>
                <Plus /> <span>New</span>
              </button>
              <button
                className="quick-toggle"
                onClick={() => {
                  setQuickOpen((value) => !value);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="Quick actions"
              >
                <ChevronDown />
              </button>
              {quickOpen && (
                <div className="topbar-popover quick-popover">
                  <span className="popover-label">Quick actions</span>
                  <button
                    onClick={() => {
                      setQuickOpen(false);
                      setNewAppointment(true);
                    }}
                  >
                    <CalendarPlus /> Book someone
                  </button>
                  <button
                    onClick={() => {
                      setQuickOpen(false);
                      navigate('/app/pos');
                    }}
                  >
                    <CreditCard /> Take a payment
                  </button>
                  <button
                    onClick={() => {
                      setQuickOpen(false);
                      navigate('/app/clients?new=1');
                    }}
                  >
                    <Users /> Add a client
                  </button>
                  <button
                    onClick={() => {
                      setQuickOpen(false);
                      navigate('/app/marketing?new=1');
                    }}
                  >
                    <Megaphone /> Send an offer
                  </button>
                  <button
                    onClick={() => {
                      setQuickOpen(false);
                      navigate('/app/inventory');
                    }}
                  >
                    <Boxes /> Add stock
                  </button>
                  <div className="quick-popover-foot">
                    <span>Press</span>
                    <kbd><Command size={10} /> K</kbd>
                    <span>to search</span>
                  </div>
                </div>
              )}
            </div>

            <div className="topbar-popover-wrap">
              <button
                className="topbar-profile"
                onClick={() => {
                  setProfileOpen((value) => !value);
                  setNotifOpen(false);
                  setLocationOpen(false);
                }}
              >
                <Avatar name="Jordan Lee" color="#E8674A" />
              </button>
              {profileOpen && (
                <div className="topbar-popover profile-popover">
                  <div className="profile-head">
                    <Avatar name={displayName} color="#E8674A" size="lg" />
                    <div>
                      <b>{displayName}</b>
                      <span>{auth.user?.email ?? 'demo@salonpulse.space'}</span>
                    </div>
                  </div>
                  <button onClick={() => navigate('/app/settings')} style={{ display: role === 'stylist' ? 'none' : undefined }}>
                    <Settings /> Workspace settings
                  </button>
                  <button onClick={() => navigate('/portal')}>
                    <CircleUserRound /> Client portal preview
                  </button>
                  <button onClick={() => navigate('/book')}>
                    <CalendarDays /> Public booking page
                  </button>
                  <DownloadBackupButton label="Download my backup" className="profile-menu-button" />
                  <RestoreBackupButton
                    label="Restore from a file"
                    className="profile-menu-button"
                    onRestored={() => {
                      setProfileOpen(false);
                      navigate('/app');
                    }}
                  />
                  <hr />
                  {auth.isDemo && (
                    <button
                      onClick={() => {
                        downloadWorkspace();
                        resetDemo();
                        toast('Backup downloaded. Demo workspace reset to the original data.', 'info');
                      }}
                    >
                      <ShieldCheck /> Reset demo data
                    </button>
                  )}
                  <button className="danger" onClick={() => requestExit('signout')}>
                    <LogOut /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="app-content">
          <div className="app-page" key={location.pathname}>
            <Outlet />
          </div>
        </main>

        <footer className="app-footer">
          <span>SalonPulse · salon.zstech.space</span>
          <span>
            <span className="status-dot" />{' '}
            {!auth.apiEnabled || auth.isDemo
              ? 'Saved in this browser'
              : syncStatus === 'saving'
                ? 'Saving to your salon…'
                : syncStatus === 'error'
                  ? 'Cloud save needs attention'
                  : 'Saved to your salon'}
          </span>
          <div className="app-footer-actions">
            <button
              type="button"
              className="app-footer-backup"
              onClick={() => {
                downloadWorkspace();
                toast('Backup downloaded. Keep the file somewhere safe.');
              }}
            >
              <Download /> Download backup
            </button>
            <button type="button" className="app-footer-exit" onClick={() => requestExit('leave')}>
              <ArrowUpRight /> Back to site
            </button>
          </div>
        </footer>
      </div>

      {helpOpen && (
        <HelpCenter
          onClose={() => setHelpOpen(false)}
          onReplayTour={() => {
            setHelpOpen(false);
            setTourOpen(true);
          }}
        />
      )}
      {tourOpen && <WelcomeTour onDone={finishTour} />}
      {exitMode && exitFile && (
        <SaveAndExitModal
          mode={exitMode}
          filename={exitFile}
          onCancel={() => setExitMode(null)}
          onDownloadAgain={downloadAgain}
          onContinue={continueExit}
        />
      )}

      {newAppointment && <NewAppointmentModal onClose={() => setNewAppointment(false)} />}
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </div>
  );
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { clients } = useSalon();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { role } = useAuth();
  const activeRole = role ?? 'owner';

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const allNav = groups
    .flatMap((group) => group.items)
    .filter((item) => item.roles.includes(activeRole));
  const normalized = query.trim().toLowerCase();
  const navResults = allNav.filter((item) => item.label.toLowerCase().includes(normalized));
  const clientResults = (activeRole === 'client' ? [] : clients)
    .filter(
      (client) =>
        client.name.toLowerCase().includes(normalized) ||
        client.phone.includes(normalized) ||
        client.email.toLowerCase().includes(normalized),
    )
    .slice(0, 5);
  const actionResults = commandActions.filter(
    (action) =>
      (!action.roles || action.roles.includes(activeRole)) &&
      action.label.toLowerCase().includes(normalized),
  );

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <div
      className="command-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="command-palette" role="dialog" aria-modal="true" aria-label="Search">
        <div className="command-input">
          <Search />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              const firstAction = actionResults[0];
              const firstPage = navResults[0];
              const firstClient = clientResults[0];
              if (firstAction) go(firstAction.to);
              else if (firstPage) go(firstPage.to);
              else if (firstClient) go('/app/clients');
            }}
            placeholder="Search pages, clients, actions…"
          />
          <button onClick={onClose} aria-label="Close search">
            <X />
          </button>
        </div>
        <div className="command-results">
          {actionResults.length > 0 && (
            <div className="command-group">
              <span>Actions</span>
              {actionResults.map((action) => {
                const Icon = action.icon;
                return (
                  <button key={action.label} onClick={() => go(action.to)}>
                    <i>
                      <Icon />
                    </i>
                    <b>{action.label}</b>
                    <em>Go</em>
                  </button>
                );
              })}
            </div>
          )}
          {navResults.length > 0 && (
            <div className="command-group">
              <span>Pages</span>
              {navResults.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.to} onClick={() => go(item.to)}>
                    <i>
                      <Icon />
                    </i>
                    <b>{item.label}</b>
                    <em>{item.to}</em>
                  </button>
                );
              })}
            </div>
          )}
          {clientResults.length > 0 && (
            <div className="command-group">
              <span>Clients</span>
              {clientResults.map((client) => (
                <button key={client.id} onClick={() => go('/app/clients')}>
                  <Avatar name={client.name} color={client.color} size="sm" />
                  <b>{client.name}</b>
                  <em>{client.phone}</em>
                </button>
              ))}
            </div>
          )}
          {!actionResults.length && !navResults.length && !clientResults.length && (
            <div className="command-empty">
              <Search />
              <b>No results for “{query}”</b>
              <span>Try a client name, page or action.</span>
            </div>
          )}
        </div>
        <div className="command-foot">
          <span><kbd>↵</kbd> to open</span>
          <span><kbd>esc</kbd> to close</span>
          <span className="command-brand">SalonPulse search</span>
        </div>
      </div>
    </div>
  );
}
