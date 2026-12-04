import { useState } from 'react';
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
import { PageHeader, SectionTabs, Switch } from '../../components/ui';
import { DownloadBackupButton, RestoreBackupButton } from '../../components/WorkspaceBackup';

type Tab = 'business' | 'locations' | 'booking' | 'payments' | 'notifications' | 'permissions' | 'data';

export function SettingsPage() {
  const { resetDemo, downloadWorkspace, toast } = useSalon();
  const [tab, setTab] = useState<Tab>('business');
  const [onlineBooking, setOnlineBooking] = useState(true);
  const [deposits, setDeposits] = useState(true);
  const [waitlist, setWaitlist] = useState(true);
  const [buffer, setBuffer] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [reviewRequest, setReviewRequest] = useState(true);
  const [lowStock, setLowStock] = useState(true);
  const [smsOptOut, setSmsOptOut] = useState(true);
  const [tips, setTips] = useState(true);
  const [giftCards, setGiftCards] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);
  const [managerApproval, setManagerApproval] = useState(true);
  const [saved, setSaved] = useState(false);

  const save = () => {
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
            </section>
          )}

          {tab === 'data' && (
            <section className="panel settings-panel">
              <div className="settings-head">
                <span className="settings-icon coral"><ShieldCheck /></span>
                <div><h2>Your data</h2><p>Yours to keep. Yours to take. Always.</p></div>
              </div>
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
                <div className="danger-row">
                  <RotateCcw />
                  <div><b>Reset demo data</b><span>Restore the original sample workspace. This cannot be undone.</span></div>
                  <button className="btn btn-sm btn-outline danger" onClick={() => { downloadWorkspace(); resetDemo(); toast('Backup downloaded first. Demo workspace reset.', 'info'); }}>Reset</button>
                </div>
              </div>
            </section>
          )}

          <div className="settings-footer">
            <span>Last saved today at 10:14 AM · by Jordan Lee</span>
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
