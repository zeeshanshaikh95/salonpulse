import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Gift,
  MapPin,
  MessageSquare,
  Scissors,
  Star,
  WalletCards,
  ArrowUpRight,
  Phone,
} from 'lucide-react';
import { useSalon } from '../store';
import { useAuth } from '../auth/AuthProvider';
import { getClientPortal, type ClientPortalData } from '../api';
import { Avatar, Logo, Progress, StatusBadge } from '../components/ui';
import { currency, prettyDate, timeLabel } from '../lib';

export function ClientPortalPage() {
  const store = useSalon();
  const auth = useAuth();
  const [portal, setPortal] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'upcoming' | 'history' | 'rewards' | 'gift'>('upcoming');

  useEffect(() => {
    if (!auth.apiEnabled || auth.isDemo || auth.role !== 'client' || !auth.session) return;
    let cancelled = false;
    setLoading(true);
    getClientPortal(auth.session)
      .then((data) => {
        if (!cancelled) setPortal(data);
      })
      .catch((error) => {
        if (!cancelled) {
          store.toast(
            error instanceof Error ? error.message : 'Your client portal could not load.',
            'error',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // Load once for the signed-in client.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.apiEnabled, auth.isDemo, auth.role, auth.session?.token]);

  const client = portal?.client ?? store.clients[0] ?? null;
  const appointments = portal?.appointments ?? store.appointments;
  const memberships = portal?.memberships ?? store.memberships;
  const giftCards = portal?.giftCards ?? store.giftCards;
  const salonName = portal?.salonName ?? 'The Gilded Room';

  if (!client) {
    return (
      <div className="portal-page">
        <div className="portal-empty-state">
          <Logo />
          <h1 className="display">Your portal is being prepared.</h1>
          <p>
            {loading
              ? 'Loading your appointments and rewards…'
              : 'Ask your salon to link your login to your client record.'}
          </p>
          <Link className="btn btn-outline" to="/">
            Back to SalonPulse
          </Link>
        </div>
      </div>
    );
  }

  const plan = memberships.find((item) => item.id === client.memberPlanId);
  const clientAppointments = appointments.filter((appointment) => appointment.clientId === client.id);
  const upcoming = clientAppointments.filter((appointment) => appointment.status === 'confirmed');
  const past = clientAppointments.filter((appointment) => appointment.status === 'completed');

  return (
    <div className="portal-page">
      <header className="portal-header">
        <div className="container portal-header-inner">
          <Link to="/"><Logo /></Link>
          <span className="portal-header-salon">{salonName}</span>
          <div className="portal-header-right">
            <Link to="/book" className="btn btn-sm btn-primary">Book again <ArrowRight /></Link>
            <span className="portal-avatar"><Avatar name={client.name} color={client.color} /><b>{client.name.split(' ')[0]}</b></span>
          </div>
        </div>
      </header>

      <main className="portal-main">
        <div className="container">
        <section className="portal-hero">
          <div className="portal-hero-copy">
            <span className="eyebrow">Your space</span>
            <h1 className="display">Hello, {client.name.split(' ')[0]}.</h1>
            <p>Your next visit, your rewards and the little details — all in one place.</p>
            <div className="portal-hero-actions">
              <Link className="btn btn-primary" to="/book">Book an appointment <ArrowRight /></Link>
              <button className="btn btn-outline"><MessageSquare /> Message the salon</button>
            </div>
          </div>
          <div className="portal-hero-card">
            <div className="portal-points-head">
              <span className="portal-points-icon"><Star /></span>
              <span>SalonPulse points</span>
              <b>{client.loyaltyPoints.toLocaleString()}</b>
            </div>
            <div className="portal-points-bar">
              <Progress value={(client.loyaltyPoints / 2000) * 100} color="var(--lime)" height={6} />
              <span>{2000 - client.loyaltyPoints} points to your next $25 reward</span>
            </div>
            <div className="portal-hero-card-foot">
              <span><Gift /> {giftCards.filter((card) => card.status === 'Active').length} gift cards</span>
              <span><WalletCards /> {plan ? `${plan.name} member` : 'Non-member'}</span>
            </div>
          </div>
        </section>

        <div className="portal-grid">
          <section className="portal-next">
            <div className="portal-next-head">
              <span className="eyebrow">Next appointment</span>
              <Link to="/book">Reschedule <ArrowUpRight /></Link>
            </div>
            {upcoming[0] ? (
              <>
                <div className="portal-next-date">
                  <span>{prettyDate(upcoming[0].date, { month: 'short' })}</span>
                  <b>{prettyDate(upcoming[0].date, { day: 'numeric' })}</b>
                  <em>{prettyDate(upcoming[0].date, { weekday: 'long' })}</em>
                </div>
                <div className="portal-next-info">
                  <h2>{upcoming[0].serviceName}</h2>
                  <span><Clock3 /> {timeLabel(upcoming[0].start)} · {upcoming[0].duration} minutes</span>
                  <span><MapPin /> The Gilded Room, 118 Prince St</span>
                  <span><Scissors /> with {upcoming[0].staffName}</span>
                  <div className="portal-next-actions">
                    <button className="btn btn-ink btn-sm" onClick={() => window.print()}><CalendarDays /> Add to calendar</button>
                    <button className="btn btn-outline btn-sm"><MessageSquare /> Message</button>
                  </div>
                </div>
                <div className="portal-next-price">
                  <StatusBadge status={upcoming[0].status} />
                  <b>{currency(upcoming[0].price)}</b>
                  <span>{upcoming[0].depositPaid ? 'Deposit paid' : 'Pay in salon'}</span>
                </div>
              </>
            ) : (
              <div className="portal-empty">
                <CalendarDays />
                <b>No upcoming appointment</b>
                <Link className="btn btn-primary btn-sm" to="/book">Find a time <ArrowRight /></Link>
              </div>
            )}
          </section>

          <section className="portal-member">
            <span className="eyebrow">Membership</span>
            {plan ? (
              <>
                <div className="portal-member-card" style={{ background: plan.color }}>
                  <span className="portal-member-brand">THE GILDED ROOM</span>
                  <b>{plan.name}</b>
                  <span>{currency(plan.price)} / {plan.interval}</span>
                  <div><span>MEMBER</span><b>{client.name.toUpperCase()}</b></div>
                </div>
                <ul className="portal-member-perks">
                  {plan.perks.slice(0, 3).map((perk) => <li key={perk}><Check /> {perk}</li>)}
                </ul>
                <button className="btn btn-outline btn-sm btn-block" onClick={() => {}}>Manage membership</button>
              </>
            ) : (
              <div className="portal-empty">
                <WalletCards />
                <b>No membership yet</b>
                <Link className="btn btn-primary btn-sm" to="/book">Explore memberships</Link>
              </div>
            )}
          </section>

          <section className="portal-tabs-panel">
            <div className="tabs portal-tabs">
              <button className={tab === 'upcoming' ? 'active' : ''} onClick={() => setTab('upcoming')}>Upcoming</button>
              <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>History</button>
              <button className={tab === 'rewards' ? 'active' : ''} onClick={() => setTab('rewards')}>Rewards</button>
              <button className={tab === 'gift' ? 'active' : ''} onClick={() => setTab('gift')}>Gift cards</button>
            </div>

            {tab === 'upcoming' && (
              <div className="portal-list">
                {upcoming.length > 0 ? upcoming.map((appointment) => (
                  <div className="portal-list-row" key={appointment.id}>
                    <span className="portal-list-date"><b>{prettyDate(appointment.date, { day: 'numeric' })}</b><em>{prettyDate(appointment.date, { month: 'short' })}</em></span>
                    <div><b>{appointment.serviceName}</b><span>{timeLabel(appointment.start)} · {appointment.staffName}</span></div>
                    <span className="badge badge-blue">Confirmed</span>
                    <b>{currency(appointment.price)}</b>
                  </div>
                )) : <div className="portal-empty compact"><CalendarDays /><span>No upcoming visits.</span></div>}
                <div className="portal-prep">
                  <div className="portal-prep-head"><span className="eyebrow">Before your visit</span><span>2 min read</span></div>
                  <div className="portal-prep-grid">
                    <div><Clock3 /><span><b>Arrive 10 minutes early</b><em>Time to settle in with a tea or coffee.</em></span></div>
                    <div><MapPin /><span><b>118 Prince St, SoHo</b><em>Street parking after 6pm. Subway: Prince St.</em></span></div>
                    <div><MessageSquare /><span><b>Need to change?</b><em>Message us up to 24 hours before.</em></span></div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'history' && (
              <div className="portal-list">
                {past.length > 0 ? past.map((appointment) => (
                  <div className="portal-list-row" key={appointment.id}>
                    <span className="portal-list-date"><b>{prettyDate(appointment.date, { day: 'numeric' })}</b><em>{prettyDate(appointment.date, { month: 'short' })}</em></span>
                    <div><b>{appointment.serviceName}</b><span>{appointment.staffName} · {appointment.room}</span></div>
                    <span className="badge badge-teal">Completed</span>
                    <b>{currency(appointment.price)}</b>
                  </div>
                )) : (
                  <div className="portal-list-row">
                    <span className="portal-list-date"><b>25</b><em>Apr</em></span>
                    <div><b>Signature Cut & Finish</b><span>Maya Chen · Chair 1</span></div>
                    <span className="badge badge-teal">Completed</span>
                    <b>$145</b>
                  </div>
                )}
              </div>
            )}

            {tab === 'rewards' && (
              <div className="portal-rewards">
                <div className="portal-rewards-top">
                  <div><span>Your balance</span><b>{client.loyaltyPoints.toLocaleString()} pts</b></div>
                  <div><span>Next reward</span><b>$25 off</b><em>at 2,000 points</em></div>
                  <button className="btn btn-primary btn-sm" onClick={() => {}}>Redeem points</button>
                </div>
                <div className="portal-reward-list">
                  {[
                    ['$25 off any service', '2,000 points', true],
                    ['Complimentary gloss', '3,500 points', false],
                    ['Product gift set', '4,000 points', false],
                  ].map(([name, cost, available]) => (
                    <div key={name as string}>
                      <Gift />
                      <span><b>{name}</b><em>{cost}</em></span>
                      <button className="btn btn-sm btn-outline" disabled={!available}>{available ? 'Redeem' : 'Locked'}</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'gift' && (
              <div className="portal-gift-list">
                {giftCards.map((card) => (
                  <div className="portal-gift-card" key={card.id}>
                    <div className="portal-gift-visual"><Gift /><span>SALONPULSE</span><b>{currency(card.balance)}</b><em className="mono">{card.code}</em></div>
                    <div className="portal-gift-info">
                      <b>Gift card</b>
                      <span>From {card.purchaser}</span>
                      <em>Balance {currency(card.balance)} of {currency(card.value)}</em>
                      <StatusBadge status={card.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="portal-side">
            <div className="portal-side-card">
              <span className="eyebrow">Your artist</span>
              <div className="portal-artist">
                <Avatar name={upcoming[0]?.staffName ?? 'Maya Chen'} color="#E8674A" size="lg" />
                <div><b>{upcoming[0]?.staffName ?? 'Maya Chen'}</b><span>Senior Stylist · 4.9 ★</span></div>
              </div>
              <p>“Ask for the quiet chair and an oat milk latte. We’ll take care of the rest.”</p>
              <button className="btn btn-outline btn-sm btn-block"><MessageSquare /> Message Maya</button>
            </div>
            <div className="portal-side-card">
              <span className="eyebrow">Treat yourself</span>
              <div className="portal-reco">
                <span className="portal-reco-icon"><Scissors /></span>
                <div><b>Gloss & Tone</b><span>Keep the shine between visits · 90 min</span></div>
                <Link to="/book"><ArrowRight /></Link>
              </div>
              <div className="portal-reco">
                <span className="portal-reco-icon gold"><Star /></span>
                <div><b>Glass Skin Serum</b><span>Your artist’s pick · $64</span></div>
                <Link to="/book"><ArrowRight /></Link>
              </div>
            </div>
            <div className="portal-side-contact">
              <Phone />
              <span><b>Need a hand?</b><em>+1 (212) 555-0140</em></span>
            </div>
          </aside>
        </div>
        </div>
      </main>

      <footer className="portal-footer">
        <div className="container">
          <span>© {new Date().getFullYear()} The Gilded Room · Powered by SalonPulse</span>
          <div><a href="#privacy">Privacy</a><a href="#terms">Terms</a><Link to="/">Back to SalonPulse</Link></div>
        </div>
      </footer>
    </div>
  );
}
