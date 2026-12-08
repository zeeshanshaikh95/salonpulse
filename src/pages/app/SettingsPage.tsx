import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  CreditCard,
  Download,
  Globe,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';
import { useSalon } from '../../store';
import { useAuth } from '../../auth/AuthProvider';
import {
  apiEnabled,
  createAccount,
  createServerBackup,
  createStripeCheckout,
  listAccounts,
  listAudit,
  listBackups,
  type AccountRecord,
  type AuditRecord,
  type BackupRecord,
} from '../../api';
import { PageHeader, SectionTabs, Switch } from '../../components/ui';
import { DownloadBackupButton, RestoreBackupButton } from '../../components/WorkspaceBackup';

type Tab = 'business' | 'locations' | 'booking' | 'payments' | 'notifications' | 'permissions' | 'data';

export function SettingsPage() {
  const { resetDemo, downloadWorkspace, toast, clients, settings, updateSettings } = useSalon();
  const auth = useAuth();
  const cloud =
    apiEnabled && !auth.isDemo && Boolean(auth.session) && Boolean(auth.user);
  const [tab, setTab] = useState<Tab>('business');
  const [onlineBooking, setOnlineBooking] = useState(settings.onlineBooking);
  const [deposits, setDeposits] = useState(settings.deposits);
  const [waitlist, setWaitlist] = useState(settings.waitlist);
  const [buffer, setBuffer] = useState(settings.buffer);
  const [reminders, setReminders] = useState(settings.reminders);
  const [reviewRequest, setReviewRequest] = useState(settings.reviewRequest);
  const [lowStock, setLowStock] = useState(settings.lowStock);
  const [smsOptOut, setSmsOptOut] = useState(settings.quietHours);
  const [tips, setTips] = useState(settings.tips);
  const [giftCards, setGiftCards] = useState(settings.giftCards);
  const [twoFactor, setTwoFactor] = useState(settings.twoFactor);
  const [managerApproval, setManagerApproval] = useState(settings.managerApproval);
  const [saved, setSaved] = useState(false);
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [serverBackups, setServerBackups] = useState<BackupRecord[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [accountBusy, setAccountBusy] = useState(false);
  const [stripeBusy, setStripeBusy] = useState(false);
  const [newLogin, setNewLogin] = useState({
    name: '',
    email: '',
    password: '',
    role: 'stylist' as 'manager' | 'stylist' | 'client',
    clientId: '',
  });

  useEffect(() => {
    if (!cloud || !auth.session) return;
    let cancelled = false;
    if (tab === 'permissions') {
      setCloudLoading(true);
      listAccounts(auth.session)
        .then((rows) => {
          if (!cancelled) setAccounts(rows);
        })
        .catch((error) => {
          if (!cancelled) toast(error instanceof Error ? error.message : 'Could not load logins.', 'error');
        })
        .finally(() => {
          if (!cancelled) setCloudLoading(false);
        });
    }
    if (tab === 'data') {
      setCloudLoading(true);
      Promise.all([listAudit(auth.session, 40), listBackups(auth.session)])
        .then(([logs, backups]) => {
          if (cancelled) return;
          setAuditLogs(logs);
          setServerBackups(backups);
        })
        .catch((error) => {
          if (!cancelled) toast(error instanceof Error ? error.message : 'Could not load activity.', 'error');
        })
        .finally(() => {
          if (!cancelled) setCloudLoading(false);
        });
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, cloud, auth.session?.token]);

  const addLogin = async () => {
    if (!auth.session) return;
    setAccountBusy(true);
    try {
      const created = await createAccount(auth.session, {
        name: newLogin.name,
        email: newLogin.email,
        password: newLogin.password,
        role: newLogin.role,
        clientId: newLogin.role === 'client' ? newLogin.clientId : null,
      });
      setAccounts((current) => [...current, created]);
      setNewLogin({ name: '', email: '', password: '', role: 'stylist', clientId: '' });
      toast(`${created.name} can now sign in as a ${created.role}.`);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not create that login.', 'error');
    } finally {
      setAccountBusy(false);
    }
  };

  const makeServerBackup = async () => {
    if (!auth.session) return;
    try {
      await createServerBackup(auth.session);
      const rows = await listBackups(auth.session);
      setServerBackups(rows);
      toast('A secure snapshot was saved on the server.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not create a server backup.', 'error');
    }
  };

  const openStripeTest = async () => {
    if (!auth.session) return;
    setStripeBusy(true);
    try {
      const result = await createStripeCheckout(auth.session, {
        amountCents: 100,
        description: 'SalonPulse secure test payment',
      });
      window.location.assign(result.url);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Stripe is not configured yet.', 'error');
      setStripeBusy(false);
    }
  };


  const save = () => {
    updateSettings({
      onlineBooking,
      deposits,
      waitlist,
      buffer,
      reminders,
      reviewRequest,
      lowStock,
      quietHours: smsOptOut,
      tips,
      giftCards,
      twoFactor,
      managerApproval,
    });
    setSaved(true);
    toast('Settings saved. The whole workspace is up to date.');
    window.setTimeout(() => setSaved(false), 2400);
  };

  return (
    <>
      <PageHeader
        eyebrow="Your settings"
        title="Make it feel like yours."
        description="The rules, hours and details that make SalonPulse fit the way your salon actually works."
        actions={
          <button className="btn btn-primary" onClick={save}>
            {saved ? <Check /> : <Save />} {saved ? 'Saved' : 'Save changes'}
          </button>
        }
      />

      <div className="settings-layout">
        <aside className="settings-nav">
          <SectionTabs
            tabs={[
              { id: 'business', label: 'Business' },
              { id: 'locations', label: 'Locations' },
              { id: 'booking', label: 'Booking' },
              { id: 'payments', label: 'Payments' },
              { id: 'notifications', label: 'Notifications' },
              { id: 'permissions', label: 'Team & access' },
              { id: 'data', label: 'Data' },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div className="settings-nav-note">
            <ShieldCheck />
            <span>Your data is never used to train AI. You can export everything, anytime.</span>
          </div>
        </aside>

        <div className="settings-content">
          {tab === 'business' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon coral"><Store /></span>
                <div><h2>Business details</h2><p>This is what clients see on receipts and your booking page.</p></div>
              </div>
              <div className="settings-form">
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="business-name">Salon name</label>
                    <input id="business-name" className="input" defaultValue="The Gilded Room" />
                  </div>
                  <div className="field">
                    <label htmlFor="business-legal">Legal name</label>
                    <input id="business-legal" className="input" defaultValue="The Gilded Room LLC" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="business-email">Email</label>
                    <input id="business-email" className="input" type="email" defaultValue="hello@gildedroom.com" />
                  </div>
                  <div className="field">
                    <label htmlFor="business-phone">Phone</label>
                    <input id="business-phone" className="input" defaultValue="+1 (212) 555-0140" />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="business-address">Address</label>
                  <input id="business-address" className="input" defaultValue="118 Prince St, New York, NY 10012" />
                </div>
                <div className="form-row three">
                  <div className="field">
                    <label htmlFor="business-timezone">Timezone</label>
                    <select id="business-timezone" className="select"><option>Eastern Time (EST)</option><option>Central Time</option><option>Pacific Time</option><option>GMT</option></select>
                  </div>
                  <div className="field">
                    <label htmlFor="business-currency">Currency</label>
                    <select id="business-currency" className="select"><option>USD — US Dollar</option><option>GBP — Pound Sterling</option><option>EUR — Euro</option><option>AED — Dirham</option></select>
                  </div>
                  <div className="field">
                    <label htmlFor="business-phone-code">Country</label>
                    <select id="business-phone-code" className="select"><option>United States</option><option>United Kingdom</option><option>United Arab Emirates</option><option>India</option></select>
                  </div>
                </div>
                <div className="field">
                  <label>Brand colour</label>
                  <div className="brand-colour-row">
                    {['#E8674A', '#2F7D6D', '#7C63B0', '#C29238', '#14110F'].map((color) => (
                      <button key={color} style={{ background: color }} aria-label={color} className={color === '#E8674A' ? 'active' : ''}>
                        {color === '#E8674A' && <Check />}
                      </button>
                    ))}
                    <span>Used on your booking page and receipts.</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {tab === 'locations' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon teal"><MapPin /></span>
                <div><h2>Locations</h2><p>Every studio shares one brand and one client book, with local control.</p></div>
              </div>
              <div className="location-cards">
                {[
                  ['SoHo', '118 Prince St, New York', '+1 (212) 555-0140', '86%', true, '#E8674A'],
                  ['Brooklyn', '44 Wythe Ave, Brooklyn', '+1 (718) 555-0188', '78%', true, '#2F7D6D'],
                  ['Miami', '2200 Collins Ave, Miami', '+1 (305) 555-0124', '71%', false, '#7C63B0'],
                ].map(([name, address, phone, booked, primary, color]) => (
                  <div className="location-setting-card" key={name as string}>
                    <span className="location-setting-mark" style={{ background: color as string }}>{String(name).slice(0, 1)}</span>
                    <div>
                      <b>{name} {primary ? <span className="badge badge-lime">Primary</span> : null}</b>
                      <span>{address}</span>
                      <em>{phone} · {booked} booked</em>
                    </div>
                    <button className="btn btn-sm btn-outline" onClick={() => toast(`${name} location settings opened.`, 'info')}>Edit</button>
                  </div>
                ))}
                <button className="location-add" onClick={() => toast('New location wizard opened.', 'info')}>
                  <Plus /> Add another location
                </button>
              </div>
              <div className="settings-note">
                <Globe />
                <span>Locations share clients, gift cards and memberships. Services, prices and stock can differ by studio.</span>
              </div>
            </section>
          )}

          {tab === 'booking' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon gold"><CalendarDays /></span>
                <div><h2>Booking rules</h2><p>Protect the day without making it hard to book.</p></div>
              </div>
              <div className="settings-toggle-list">
                <SettingRow title="Online booking" detail="Let clients book from your branded page, 24/7." checked={onlineBooking} onChange={() => setOnlineBooking((value) => !value)} />
                <SettingRow title="Require deposits" detail="Take a card deposit for services over $200." checked={deposits} onChange={() => setDeposits((value) => !value)} />
                <SettingRow title="Waitlist" detail="Offer a cancelled slot to the next guest automatically." checked={waitlist} onChange={() => setWaitlist((value) => !value)} />
                <SettingRow title="Service buffer" detail="Add 15 minutes after colour and long services." checked={buffer} onChange={() => setBuffer((value) => !value)} />
              </div>
              <div className="settings-form compact">
                <div className="form-row three">
                  <div className="field">
                    <label htmlFor="booking-window">Booking window</label>
                    <select id="booking-window" className="select"><option>8 weeks ahead</option><option>12 weeks ahead</option><option>6 months ahead</option></select>
                  </div>
                  <div className="field">
                    <label htmlFor="cancellation">Cancellation window</label>
                    <select id="cancellation" className="select"><option>24 hours</option><option>48 hours</option><option>72 hours</option></select>
                  </div>
                  <div className="field">
                    <label htmlFor="deposit-amount">Deposit</label>
                    <select id="deposit-amount" className="select"><option>20% of service</option><option>25% of service</option><option>Fixed $50</option></select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="booking-note">Booking page welcome note</label>
                  <textarea id="booking-note" className="textarea" defaultValue="A quiet corner of SoHo for hair, skin and the small rituals that make you feel like you." />
                </div>
              </div>
              <a className="settings-preview-link" href="/book" target="_blank" rel="noreferrer">
                Open booking page <Globe />
              </a>
            </section>
          )}

          {tab === 'payments' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon plum"><CreditCard /></span>
                <div><h2>Payments & tax</h2><p>How money moves through the salon.</p></div>
              </div>
              <div className="settings-toggle-list">
                <SettingRow title="Tips at checkout" detail="Offer 15%, 20% and 25% presets with a custom option." checked={tips} onChange={() => setTips((value) => !value)} />
                <SettingRow title="Gift cards" detail="Let clients buy, send and redeem digital gift cards." checked={giftCards} onChange={() => setGiftCards((value) => !value)} />
              </div>
              <div className="settings-form compact">
                <div className="form-row three">
                  <div className="field">
                    <label htmlFor="tax-rate">Sales tax</label>
                    <input id="tax-rate" className="input" defaultValue="8.25%" />
                  </div>
                  <div className="field">
                    <label htmlFor="card-processor">Card processor</label>
                    <select id="card-processor" className="select"><option>SalonPulse Pay</option><option>Stripe</option><option>Square</option></select>
                  </div>
                  <div className="field">
                    <label htmlFor="payout">Payout schedule</label>
                    <select id="payout" className="select"><option>Daily</option><option>Weekly</option><option>Twice weekly</option></select>
                  </div>
                </div>
                <div className="payment-integration">
                  <div className="integration-brand">SP</div>
                  <div>
                    <b>SalonPulse Pay</b>
                    <span>Connected · last payout today at 10:02 AM</span>
                  </div>
                  <span className="badge badge-teal">Active</span>
                  <button className="btn btn-sm btn-outline" onClick={() => toast('Payment provider settings opened.', 'info')}>Manage</button>
                </div>

                <div className="stripe-connect">
                  <span className="stripe-connect-icon"><CreditCard /></span>
                  <div>
                    <b>Secure card payments with Stripe</b>
                    <p>
                      Payments open in Stripe’s hosted checkout. SalonPulse never sees or stores
                      card numbers — only the Stripe payment ID and status.
                    </p>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={!cloud || stripeBusy}
                      onClick={openStripeTest}
                    >
                      {stripeBusy ? 'Opening Stripe…' : 'Try a $1 test payment'}
                    </button>
                    {!cloud && <em>Sign in to a cloud workspace to test Stripe.</em>}
                  </div>
                </div>
              </div>
            </section>
          )}

          {tab === 'notifications' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon teal"><Bell /></span>
                <div><h2>Notifications</h2><p>When SalonPulse should tap you on the shoulder.</p></div>
              </div>
              <div className="settings-toggle-list">
                <SettingRow title="Appointment reminders" detail="SMS and email 24 hours before the visit." checked={reminders} onChange={() => setReminders((value) => !value)} />
                <SettingRow title="Review requests" detail="Two hours after checkout, only for completed visits." checked={reviewRequest} onChange={() => setReviewRequest((value) => !value)} />
                <SettingRow title="Low stock alerts" detail="Notify a manager when a product hits its reorder point." checked={lowStock} onChange={() => setLowStock((value) => !value)} />
                <SettingRow title="Quiet hours" detail="Never send marketing before 9am or after 8pm." checked={smsOptOut} onChange={() => setSmsOptOut((value) => !value)} />
              </div>
              <div className="notification-preview">
                <div className="preview-phone small">
                  <div className="preview-phone-head">
                    <span className="preview-phone-avatar">SP</span>
                    <div><b>SalonPulse</b><em>now</em></div>
                  </div>
                  <div className="preview-bubble">
                    Hi Ava, this is a gentle reminder for your Signature Cut tomorrow at 9:00 AM with Maya. Reply R to reschedule.
                  </div>
                  <span className="preview-sent">SMS preview · 118 characters</span>
                </div>
              </div>
            </section>
          )}

          {tab === 'permissions' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon blue"><Users /></span>
                <div><h2>Team & access</h2><p>Give people the keys they need, nothing more.</p></div>
              </div>
              <div className="settings-toggle-list">
                <SettingRow title="Two-factor authentication" detail="Require a second step for owners and managers." checked={twoFactor} onChange={() => setTwoFactor((value) => !value)} />
                <SettingRow title="Manager approval" detail="Discounts over 15% need a manager code." checked={managerApproval} onChange={() => setManagerApproval((value) => !value)} />
              </div>
              <div className="permission-table">
                <div className="permission-head"><span>Permission</span><span>Owner</span><span>Manager</span><span>Stylist</span><span>Front desk</span></div>
                {[
                  ['View calendar', true, true, true, true],
                  ['Edit client records', true, true, true, true],
                  ['Take payments', true, true, true, true],
                  ['Issue refunds', true, true, false, true],
                  ['See reports', true, true, false, false],
                  ['Run payroll', true, true, false, false],
                  ['Edit settings', true, false, false, false],
                ].map(([permission, ...values]) => (
                  <div className="permission-row" key={permission as string}>
                    <span>{permission}</span>
                    {values.map((allowed, index) => (
                      <span key={index} className={allowed ? 'allowed' : 'denied'}>{allowed ? <Check /> : '—'}</span>
                    ))}
                  </div>
                ))}
              </div>

              <div className="account-manager">
                <div className="account-manager-head">
                  <div>
                    <h3>Login accounts</h3>
                    <p>Owner, manager, stylist and client sign-ins for this salon.</p>
                  </div>
                  <span className={`badge ${cloud ? 'badge-teal' : 'badge-gold'}`}>
                    {cloud ? 'Cloud secured' : 'Demo mode'}
                  </span>
                </div>

                {cloud ? (
                  <>
                    <div className="account-list">
                      {cloudLoading && <p className="drawer-note">Loading accounts…</p>}
                      {accounts.map((account) => (
                        <div className="account-row" key={account.id}>
                          <span className="account-avatar">{account.name.slice(0, 2).toUpperCase()}</span>
                          <div>
                            <b>{account.name}</b>
                            <span>{account.email}</span>
                          </div>
                          <span className={`badge ${account.role === 'owner' ? 'badge-coral' : account.role === 'manager' ? 'badge-plum' : account.role === 'client' ? 'badge-blue' : 'badge-teal'}`}>
                            {account.role}
                          </span>
                          <span className={`badge ${account.active ? 'badge-outline' : 'badge-gold'}`}>
                            {account.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="account-form">
                      <div className="form-row">
                        <div className="field">
                          <label htmlFor="account-name">Name</label>
                          <input
                            id="account-name"
                            className="input"
                            value={newLogin.name}
                            onChange={(event) => setNewLogin({ ...newLogin, name: event.target.value })}
                            placeholder="Alex Rivera"
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="account-email">Email</label>
                          <input
                            id="account-email"
                            className="input"
                            type="email"
                            value={newLogin.email}
                            onChange={(event) => setNewLogin({ ...newLogin, email: event.target.value })}
                            placeholder="alex@salon.com"
                          />
                        </div>
                      </div>
                      <div className="form-row three">
                        <div className="field">
                          <label htmlFor="account-role">Role</label>
                          <select
                            id="account-role"
                            className="select"
                            value={newLogin.role}
                            onChange={(event) =>
                              setNewLogin({
                                ...newLogin,
                                role: event.target.value as 'manager' | 'stylist' | 'client',
                              })
                            }
                          >
                            {auth.role === 'owner' && <option value="manager">Manager</option>}
                            <option value="stylist">Stylist</option>
                            <option value="client">Client</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor="account-password">Temporary password</label>
                          <input
                            id="account-password"
                            className="input"
                            type="text"
                            value={newLogin.password}
                            onChange={(event) => setNewLogin({ ...newLogin, password: event.target.value })}
                            placeholder="At least 10 characters"
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="account-client">Linked client</label>
                          <select
                            id="account-client"
                            className="select"
                            value={newLogin.clientId}
                            disabled={newLogin.role !== 'client'}
                            onChange={(event) => setNewLogin({ ...newLogin, clientId: event.target.value })}
                          >
                            <option value="">Choose a client</option>
                            {clients.map((client) => (
                              <option key={client.id} value={client.id}>{client.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={
                          accountBusy ||
                          !newLogin.name.trim() ||
                          !newLogin.email.trim() ||
                          newLogin.password.length < 10 ||
                          (newLogin.role === 'client' && !newLogin.clientId)
                        }
                        onClick={addLogin}
                      >
                        {accountBusy ? 'Creating login…' : 'Create login'}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="settings-note">
                    <ShieldCheck />
                    <span>
                      Real logins appear here once the API and database are connected. Demo mode
                      keeps all data in this browser.
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}

          {tab === 'data' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon coral"><ShieldCheck /></span>
                <div><h2>Your data</h2><p>Yours to keep. Yours to take. Always.</p></div>
              </div>

              {cloud && (
                <div className="server-data">
                  <div className="server-data-head">
                    <div>
                      <b>Server snapshots</b>
                      <span>Kept on the server, separate from this browser.</span>
                    </div>
                    <button className="btn btn-sm btn-outline" onClick={makeServerBackup} disabled={cloudLoading}>
                      <Save /> Save snapshot now
                    </button>
                  </div>
                  <div className="server-data-list">
                    {serverBackups.length === 0 && <p className="drawer-note">No server snapshots yet. One will be created automatically every night.</p>}
                    {serverBackups.map((backup) => (
                      <div className="server-data-row" key={backup.id}>
                        <span className="badge badge-teal">{backup.kind}</span>
                        <span>{new Date(backup.created_at).toLocaleString()}</span>
                        <em>{Math.max(1, Math.round(Number(backup.bytes) / 1024))} KB</em>
                      </div>
                    ))}
                  </div>

                  <div className="server-data-head">
                    <div>
                      <b>Recent activity</b>
                      <span>Who changed what, and when.</span>
                    </div>
                    <span className="badge badge-outline">{auditLogs.length} events</span>
                  </div>
                  <div className="audit-list">
                    {auditLogs.slice(0, 12).map((log) => (
                      <div className="audit-row" key={log.id}>
                        <span className="audit-dot" />
                        <div>
                          <b>{log.action.replace(/[._]/g, ' ')}</b>
                          <span>{log.actor_name} · {log.actor_role} · {log.entity}</span>
                        </div>
                        <em>{new Date(log.created_at).toLocaleString()}</em>
                      </div>
                    ))}
                    {auditLogs.length === 0 && <p className="drawer-note">No activity recorded yet.</p>}
                  </div>
                </div>
              )}

              <div className="data-actions">
                <div>
                  <Download />
                  <div>
                    <b>Save a copy of everything</b>
                    <span>Download one file with your clients, bookings, services and payments. Open it again from any SalonPulse login.</span>
                  </div>
                  <DownloadBackupButton label="Download" className="btn btn-sm btn-outline" />
                </div>
                <div>
                  <ShieldCheck />
                  <div>
                    <b>Open a backup</b>
                    <span>Choose a .salonpulse.json file to put your workspace back exactly as it was.</span>
                  </div>
                  <RestoreBackupButton label="Restore" className="btn btn-sm btn-outline" />
                </div>
                <div>
                  <ShieldCheck />
                  <div><b>Privacy & security</b><span>No AI training. No data selling. Your clients stay yours.</span></div>
                  <button className="btn btn-sm btn-outline" onClick={() => toast('Privacy centre opened.', 'info')}>Review</button>
                </div>
                {!cloud && (
                  <div className="danger-row">
                    <RotateCcw />
                    <div><b>Reset demo data</b><span>Restore the original sample workspace. This cannot be undone.</span></div>
                    <button className="btn btn-sm btn-outline danger" onClick={() => { downloadWorkspace(); resetDemo(); toast('Backup downloaded first. Demo workspace reset.', 'info'); }}>Reset</button>
                  </div>
                )}
              </div>
            </section>
          )}

          <div className="settings-footer">
            <span>Saved automatically · {auth.user?.name ?? 'Demo workspace'}</span>
            <button className="btn btn-primary" onClick={save}>
              {saved ? <Check /> : <Save />} {saved ? 'Saved' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function SettingRow({
  title,
  detail,
  checked,
  onChange,
}: {
  title: string;
  detail: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="setting-row">
      <div><b>{title}</b><span>{detail}</span></div>
      <Switch checked={checked} onChange={onChange} color="coral" />
    </div>
  );
}
