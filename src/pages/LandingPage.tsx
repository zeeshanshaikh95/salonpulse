import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChartBar as BarChart3,
  BellRing,
  Boxes,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  Gift,
  Globe as Globe2,
  Layers,
  MapPin,
  Menu,
  Megaphone,
  Minus,
  Play,
  Plus,
  Scissors,
  ShieldCheck,
  Smartphone,
  Star,
  Users,
  WalletCards,
  X,
  Zap,
} from 'lucide-react';
import { useSalon } from '../store';
import { Modal, Avatar, Sparkline, AreaChart, Progress } from '../components/ui';
import { currency } from '../lib';

const navItems = [
  { label: 'Platform', href: '#platform' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Stories', href: '#stories' },
  { label: 'FAQ', href: '#faq' },
];

const tourTabs = [
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'frontdesk', label: 'Front desk', icon: BellRing },
  { id: 'checkout', label: 'Checkout', icon: CreditCard },
  { id: 'clients', label: 'Clienteling', icon: Users },
] as const;

type TourTab = (typeof tourTabs)[number]['id'];

const moduleCards = [
  { icon: CalendarDays, title: 'Smart scheduling', text: 'Multi-chair, multi-location booking with deposits and waitlists.' },
  { icon: BellRing, title: 'Front desk', text: 'Check-ins, queues, walk-ins and room turns in one live view.' },
  { icon: CreditCard, title: 'POS & payments', text: 'Cards, cash, tips, split payments, gift cards and receipts.' },
  { icon: Users, title: 'Client CRM', text: 'Formulas, notes, photos, preferences and a full client history.' },
  { icon: Megaphone, title: 'Marketing', text: 'Email, SMS and WhatsApp campaigns with real revenue attribution.' },
  { icon: Boxes, title: 'Inventory', text: 'Retail and back-bar stock, reorder points and purchase orders.' },
  { icon: WalletCards, title: 'Memberships', text: 'Recurring plans, packages, credits and benefits that renew themselves.' },
  { icon: Gift, title: 'Gift cards', text: 'Digital and physical cards, balances and redemption tracking.' },
  { icon: Scissors, title: 'Team & payroll', text: 'Schedules, time clock, commissions, tips and pay runs.' },
  { icon: BarChart3, title: 'Reports', text: 'Revenue, utilisation, retention and performance in real time.' },
  { icon: MapPin, title: 'Multi-location', text: 'One brand, every studio, with location-level control.' },
  { icon: Smartphone, title: 'Client portal', text: 'A beautiful self-serve space for bookings, rewards and history.' },
];

const plans = [
  {
    name: 'Studio',
    price: 49,
    blurb: 'For a single location finding its rhythm.',
    features: ['1 location', 'Up to 5 team members', 'Online booking', 'POS & payments', 'Client CRM', 'Standard reports'],
    cta: 'Start free trial',
  },
  {
    name: 'Growth',
    price: 99,
    blurb: 'For busy salons ready to run a tighter ship.',
    features: [
      'Everything in Studio',
      'Unlimited team members',
      'Marketing automation',
      'Memberships & packages',
      'Inventory & purchase orders',
      'Payroll & commissions',
    ],
    cta: 'Start free trial',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: null,
    blurb: 'For groups, franchises and multi-site brands.',
    features: [
      'Everything in Growth',
      'Unlimited locations',
      'Centralised reporting',
      'Branded client apps',
      'API access',
      'Dedicated success manager',
    ],
    cta: 'Talk to sales',
  },
];

const faqs = [
  {
    q: 'Can I migrate from my current salon software?',
    a: 'Yes. Our team maps your services, clients, appointments, formulas and product data, then runs a parallel week so nothing gets lost in the switch. Migration is included on Growth and Enterprise.',
  },
  {
    q: 'Does SalonPulse work for barbershops, spas and nail studios?',
    a: 'It is built for every appointment-led beauty business. You can shape services, rooms, resources, commissions and intake forms for hair, barbering, skin, nails, brows, makeup and bridal teams.',
  },
  {
    q: 'Do my clients need to download an app?',
    a: 'No. Clients book, manage appointments, buy gift cards and check their rewards from a fast branded web portal. A native-style app experience is available on Enterprise.',
  },
  {
    q: 'How does the free trial work?',
    a: 'You get 14 days of the full Growth plan with your real service menu and team. No card is required. If SalonPulse is not a fit, export your data at any time.',
  },
  {
    q: 'Is there any AI in the product?',
    a: 'No. SalonPulse is deliberately AI-free. Every automation is a clear rule you create and can see: if this happens, do that. You stay in control of your clients, your voice and your data.',
  },
  {
    q: 'What happens to my data if I leave?',
    a: 'Your data is yours. Export clients, appointments, transactions, formulas and product records as CSV at any time. We never sell or share client data.',
  },
];

const salons = [
  'The Gilded Room',
  'Atelier Nine',
  'Mellow Studio',
  'Saint & Co.',
  'Ritual House',
  'Nova Hair',
  'The Cut Club',
];

const testimonials = [
  {
    quote:
      'We replaced four tools and a group chat. The front desk finally sees the same thing the floor does, and our rebook rate climbed 11 points in a quarter.',
    name: 'Maya Chen',
    role: 'Owner, The Gilded Room',
    initials: 'MC',
    color: '#E8674A',
  },
  {
    quote:
      'The client record is the magic. Formulas, notes, photos, allergies — every stylist can pick up the story without asking the client to repeat it.',
    name: 'Luca Moretti',
    role: 'Colour Director, Atelier Nine',
    initials: 'LM',
    color: '#2F7D6D',
  },
  {
    quote:
      'Running three locations used to mean three different versions of the truth. Now I open one dashboard on Monday and know exactly where to spend my time.',
    name: 'Sasha Bell',
    role: 'Founder, Ritual House',
    initials: 'SB',
    color: '#7C63B0',
  },
];

const revenuePreview = [
  { label: 'Mon', value: 3120 },
  { label: 'Tue', value: 2860 },
  { label: 'Wed', value: 3740 },
  { label: 'Thu', value: 4210 },
  { label: 'Fri', value: 4980 },
  { label: 'Sat', value: 6420 },
  { label: 'Sun', value: 3840 },
];

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tour, setTour] = useState<TourTab>('calendar');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoOpen, setDemoOpen] = useState(false);
  const [tourVideo, setTourVideo] = useState(false);
  const { toast } = useSalon();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <div className="marketing">
      <header className={`site-nav${scrolled ? ' scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" aria-label="SalonPulse home">
            <span className="pulse-logo">
              <span className="pulse-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path
                    d="M3 17h5l2.2-6 3.9 13 3.7-17 3.6 14 2.1-4h5.5"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="pulse-word">
                Salon<span>Pulse</span>
              </span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary">
            {navItems.map((item) => (
              <a key={item.label} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <Link className="nav-login" to="/login">
              Sign in
            </Link>
            <Link className="btn btn-primary btn-sm nav-demo" to="/signup">
              Start free trial
              <ArrowUpRight />
            </Link>
            <button
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-nav">
          <nav>
            {navItems.map((item, index) => (
              <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {item.label}
                <ArrowUpRight />
              </a>
            ))}
            <Link to="/signup" onClick={() => setMenuOpen(false)}>
              <span>+</span>
              Start free trial
              <ArrowUpRight />
            </Link>
            <Link to="/app" onClick={() => setMenuOpen(false)}>
              <span>→</span>
              Open live demo
              <ArrowUpRight />
            </Link>
            <Link to="/login" onClick={() => setMenuOpen(false)}>
              <span>→</span>
              Sign in
            </Link>
          </nav>
          <div className="mobile-nav-foot">
            <p>Built for the people who make people feel good.</p>
            <span>salon.zstech.space</span>
          </div>
        </div>
      )}

      <main>
        <section className="hero">
          <div className="hero-noise" />
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker">
                <span className="live-dot" />
                The operating system for modern salons
              </div>
              <h1>
                Every chair.
                <br />
                Every client.
                <br />
                <em>One rhythm.</em>
              </h1>
              <p className="hero-sub">
                Booking, front desk, payments, CRM, marketing, inventory and payroll — one
                beautifully connected workspace that keeps your whole salon moving in time.
              </p>
              <div className="hero-cta">
                <Link className="btn btn-primary btn-lg" to="/signup">
                  Start free trial
                  <ArrowRight />
                </Link>
                <button className="btn btn-outline btn-lg" onClick={() => setTourVideo(true)}>
                  <span className="play-dot">
                    <Play size={12} fill="currentColor" />
                  </span>
                  See it in motion
                </button>
              </div>
              <div className="hero-trust">
                <span>
                  <Check /> 14-day free trial
                </span>
                <span>
                  <Check /> No card required
                </span>
                <span>
                  <Check /> AI-free by design
                </span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-badge pulse-card-a">
                <span className="hero-badge-icon">
                  <CalendarDays size={16} />
                </span>
                <div>
                  <b>+18 bookings</b>
                  <span>since this morning</span>
                </div>
              </div>

              <div className="preview-window">
                <div className="preview-topbar">
                  <div className="preview-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="preview-url">
                    <span className="live-dot" />
                    app.salonpulse.com
                  </span>
                  <span className="preview-avatar">JL</span>
                </div>

                <div className="preview-body">
                  <aside className="preview-rail">
                    <span className="preview-logo">
                      <span className="pulse-mark">
                        <svg viewBox="0 0 32 32" fill="none">
                          <path
                            d="M3 17h5l2.2-6 3.9 13 3.7-17 3.6 14 2.1-4h5.5"
                            stroke="currentColor"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </span>
                    {[CalendarDays, BellRing, Users, CreditCard, BarChart3].map((Icon, index) => (
                      <span key={index} className={`rail-icon${index === 0 ? ' active' : ''}`}>
                        <Icon />
                      </span>
                    ))}
                  </aside>

                  <div className="preview-main">
                    <div className="preview-head">
                      <div>
                        <div className="preview-eyebrow">Good morning, Jordan</div>
                        <div className="preview-title">Friday at SoHo</div>
                      </div>
                      <span className="preview-live">
                        <span className="live-dot" /> LIVE
                      </span>
                    </div>

                    <div className="preview-metrics">
                      <div className="preview-metric">
                        <span>Revenue today</span>
                        <b>$4,286</b>
                        <em>
                          <Sparkline values={[8, 12, 10, 18, 16, 24, 28]} width={66} height={22} fill />
                          <span>+12.4%</span>
                        </em>
                      </div>
                      <div className="preview-metric">
                        <span>Bookings</span>
                        <b>32</b>
                        <em>
                          <Sparkline
                            values={[4, 8, 7, 12, 10, 14, 16]}
                            color="var(--teal)"
                            width={66}
                            height={22}
                            fill
                          />
                          <span>86% full</span>
                        </em>
                      </div>
                      <div className="preview-metric preview-metric-hide">
                        <span>Rebook rate</span>
                        <b>68%</b>
                        <em>
                          <Sparkline
                            values={[12, 11, 13, 14, 15, 14, 17]}
                            color="var(--plum)"
                            width={66}
                            height={22}
                            fill
                          />
                          <span>+6 pts</span>
                        </em>
                      </div>
                    </div>

                    <div className="preview-chart">
                      <div className="preview-chart-head">
                        <span>Revenue this week</span>
                        <span className="preview-legend">
                          <i /> This week
                        </span>
                      </div>
                      <AreaChart
                        data={revenuePreview}
                        height={112}
                        showLabels
                        color="var(--coral)"
                      />
                    </div>

                    <div className="preview-today">
                      <div className="preview-today-head">
                        <span>Today’s rhythm</span>
                        <b>15 appointments</b>
                      </div>
                      {[
                        ['9:30', 'Jordan Blake', 'Gloss & Tone', 'Luca Moretti', '#2F7D6D'],
                        ['10:15', 'Noah Williams', 'Skin Reset', 'Ines Laurent', '#C29238'],
                        ['11:00', 'Mia Rodriguez', 'Balayage Studio', 'Luca Moretti', '#2F7D6D'],
                      ].map(([time, name, service, staff, color]) => (
                        <div className="preview-appt" key={`${time}${name}`}>
                          <span className="preview-time">{time}</span>
                          <Avatar name={name} color={color} size="sm" />
                          <span className="preview-client">
                            <b>{name}</b>
                            <em>{service}</em>
                          </span>
                          <span className="preview-staff">{staff.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hero-badge pulse-card-b">
                <div className="badge-ring">
                  <Check size={14} />
                </div>
                <div>
                  <b>Client checked in</b>
                  <span>Ava · Chair 1</span>
                </div>
              </div>

              <div className="hero-sticker">
                <span>AI-FREE</span>
                <b>Human</b>
                <em>by design</em>
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <div className="container hero-bottom-inner">
              <div className="hero-stat">
                <strong>4,200+</strong>
                <span>salons in rhythm</span>
              </div>
              <div className="hero-stat">
                <strong>18</strong>
                <span>countries</span>
              </div>
              <div className="hero-stat">
                <strong>2.1m</strong>
                <span>appointments a month</span>
              </div>
              <div className="hero-stat">
                <strong>99.99%</strong>
                <span>uptime</span>
              </div>
              <div className="hero-scroll">
                Scroll to see the platform
                <span />
              </div>
            </div>
          </div>
        </section>

        <section className="logo-strip" aria-label="Salons using SalonPulse">
          <div className="marquee">
            {[...salons, ...salons].map((salon, index) => (
              <span key={index} className="logo-item">
                <span className="logo-item-mark">{salon.charAt(0)}</span>
                {salon}
              </span>
            ))}
          </div>
        </section>

        <section className="section platform-section" id="platform">
          <div className="container">
            <div className="section-intro">
              <div>
                <span className="eyebrow">Built for the floor</span>
                <h2 className="display section-title">
                  Less admin.
                  <br />
                  <em>More atmosphere.</em>
                </h2>
              </div>
              <p className="section-lede">
                Your salon runs on tiny moments. SalonPulse connects every one of them — from the
                first online booking to the final receipt — so your team can stay present with the
                person in the chair.
              </p>
            </div>

            <div className="tour">
              <div className="tour-tabs" role="tablist">
                {tourTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={tour === tab.id}
                      className={tour === tab.id ? 'active' : ''}
                      onClick={() => setTour(tab.id)}
                    >
                      <Icon />
                      {tab.label}
                      {tour === tab.id && <span className="tour-tab-line" />}
                    </button>
                  );
                })}
              </div>

              <div className="tour-panel">
                <div className="tour-copy">
                  {tour === 'calendar' && (
                    <>
                      <span className="badge badge-coral">01 · Calendar</span>
                      <h3>A calendar that thinks like a salon.</h3>
                      <p>
                        See every stylist, room and resource at once. Smart gaps, colour timers,
                        deposits and waitlists are built in — not bolted on.
                      </p>
                      <ul className="check-list">
                        <li>
                          <Check /> Drag-free booking in under 20 seconds
                        </li>
                        <li>
                          <Check /> Multi-service and multi-staff appointments
                        </li>
                        <li>
                          <Check /> Automatic waitlist when a slot opens
                        </li>
                      </ul>
                      <Link to="/app/calendar" className="text-link">
                        Explore the calendar <ArrowRight />
                      </Link>
                    </>
                  )}
                  {tour === 'frontdesk' && (
                    <>
                      <span className="badge badge-gold">02 · Front desk</span>
                      <h3>Know who is here before they reach the desk.</h3>
                      <p>
                        A live queue shows check-ins, waiting guests, room turns and ready-to-pay
                        tickets. Walk-ins are welcome, not chaotic.
                      </p>
                      <ul className="check-list">
                        <li>
                          <Check /> One-tap check-in with arrival alerts
                        </li>
                        <li>
                          <Check /> Waitlist, walk-in and queue management
                        </li>
                        <li>
                          <Check /> Room, chair and resource status
                        </li>
                      </ul>
                      <Link to="/app/front-desk" className="text-link">
                        See the front desk <ArrowRight />
                      </Link>
                    </>
                  )}
                  {tour === 'checkout' && (
                    <>
                      <span className="badge badge-teal">03 · Checkout</span>
                      <h3>From chair to tap in seconds.</h3>
                      <p>
                        Add services, products, tips and discounts. Take card, cash or gift card.
                        Split a payment, email a receipt, and close the ticket with confidence.
                      </p>
                      <ul className="check-list">
                        <li>
                          <Check /> Fast POS with your full service menu
                        </li>
                        <li>
                          <Check /> Tips, splits, gift cards and deposits
                        </li>
                        <li>
                          <Check /> Daily close and payment reconciliation
                        </li>
                      </ul>
                      <Link to="/app/pos" className="text-link">
                        Try the checkout <ArrowRight />
                      </Link>
                    </>
                  )}
                  {tour === 'clients' && (
                    <>
                      <span className="badge badge-plum">04 · Clienteling</span>
                      <h3>Remember the details that bring people back.</h3>
                      <p>
                        Formulas, allergies, photos, drink orders, life updates. Every team member
                        gets the full story — and every client feels known.
                      </p>
                      <ul className="check-list">
                        <li>
                          <Check /> Colour formulas and service history
                        </li>
                        <li>
                          <Check /> Notes, tags, loyalty and memberships
                        </li>
                        <li>
                          <Check /> Before-and-after photo timeline
                        </li>
                      </ul>
                      <Link to="/app/clients" className="text-link">
                        Meet the client file <ArrowRight />
                      </Link>
                    </>
                  )}
                </div>

                <div className="tour-visual">
                  {tour === 'calendar' && <CalendarVisual />}
                  {tour === 'frontdesk' && <FrontDeskVisual />}
                  {tour === 'checkout' && <CheckoutVisual />}
                  {tour === 'clients' && <ClientVisual />}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section feature-section" id="features">
          <div className="container">
            <div className="feature-heading">
              <span className="eyebrow">One connected system</span>
              <h2 className="display section-title">
                Everything your salon needs.
                <br />
                <em>Nothing it doesn’t.</em>
              </h2>
            </div>

            <div className="bento">
              <article className="bento-card bento-booking">
                <div className="bento-copy">
                  <div className="bento-icon">
                    <Globe2 />
                  </div>
                  <h3>Booking that works while you sleep.</h3>
                  <p>
                    A branded booking page that knows your rules, your team and your real
                    availability. Deposits and policies protect your day.
                  </p>
                  <span className="bento-foot">Online booking · Waitlist · Deposits</span>
                </div>
                <div className="booking-widget">
                  <div className="booking-widget-head">
                    <span className="booking-mini-logo">
                      <Scissors size={13} /> The Gilded Room
                    </span>
                    <span className="badge badge-lime">Book now</span>
                  </div>
                  <div className="booking-steps">
                    <span className="done">1</span>
                    <i />
                    <span className="done">2</span>
                    <i />
                    <span className="active">3</span>
                    <i />
                    <span>4</span>
                  </div>
                  <b className="booking-widget-title">Choose a time</b>
                  <div className="booking-days">
                    {[
                      ['Mon', '12'],
                      ['Tue', '13'],
                      ['Wed', '14'],
                      ['Thu', '15'],
                      ['Fri', '16'],
                    ].map(([day, date], index) => (
                      <span key={day} className={index === 3 ? 'active' : ''}>
                        <em>{day}</em>
                        {date}
                      </span>
                    ))}
                  </div>
                  <div className="booking-slots">
                    {['9:00', '10:30', '11:15', '1:00', '2:45', '4:30'].map((slot, index) => (
                      <span key={slot} className={index === 2 ? 'active' : ''}>
                        {slot}
                      </span>
                    ))}
                  </div>
                  <div className="booking-widget-foot">
                    <div>
                      <span>Signature Cut & Finish</span>
                      <b>$145 · 75 min</b>
                    </div>
                    <span className="btn btn-primary btn-sm">Continue</span>
                  </div>
                </div>
              </article>

              <article className="bento-card bento-pos">
                <div className="bento-icon">
                  <CreditCard />
                </div>
                <h3>Checkout at the speed of conversation.</h3>
                <p>Tap to add. Split. Tip. Done. Every payment method, one calm screen.</p>
                <div className="pos-mini">
                  <div className="pos-mini-row">
                    <span>Signature Cut</span>
                    <b>$145</b>
                  </div>
                  <div className="pos-mini-row">
                    <span>Bond Builder</span>
                    <b>$32</b>
                  </div>
                  <div className="pos-mini-row">
                    <span>Tip</span>
                    <b>$26</b>
                  </div>
                  <div className="pos-mini-total">
                    <span>Total</span>
                    <b>$219.68</b>
                  </div>
                  <div className="pos-mini-pay">
                    <span>Tap to pay</span>
                    <span className="pos-mini-wave">)))</span>
                  </div>
                </div>
              </article>

              <article className="bento-card bento-crm">
                <div className="bento-icon">
                  <Users />
                </div>
                <h3>Every client, remembered.</h3>
                <div className="crm-mini">
                  <div className="crm-person">
                    <Avatar name="Ava Thompson" color="#E8674A" size="lg" />
                    <div>
                      <b>Ava Thompson</b>
                      <span>VIP · Member since 2022</span>
                    </div>
                  </div>
                  <div className="crm-tags">
                    <span>VIP</span>
                    <span>38 visits</span>
                    <span>Colour</span>
                  </div>
                  <div className="crm-note">
                    <span>FORMULA</span>
                    <p>Base 6N + 7.4 · 20g developer 10vol</p>
                  </div>
                  <div className="crm-note">
                    <span>NOTE</span>
                    <p>Prefers quiet appointments. Oat milk latte.</p>
                  </div>
                </div>
              </article>

              <article className="bento-card bento-marketing">
                <div className="bento-copy">
                  <div className="bento-icon">
                    <Megaphone />
                  </div>
                  <h3>Marketing with a memory.</h3>
                  <p>
                    Segments update themselves. Campaigns send on your rules. Revenue is traced
                    back to the message that earned it.
                  </p>
                  <span className="bento-foot">Email · SMS · WhatsApp · Reviews</span>
                </div>
                <div className="campaign-mini">
                  <div className="campaign-mini-head">
                    <span className="campaign-chip">GLOW SEASON</span>
                    <span className="badge badge-teal">Active</span>
                  </div>
                  <div className="campaign-big">
                    <b>$6,240</b>
                    <span>revenue from 842 sends</span>
                  </div>
                  <div className="campaign-bars">
                    <div>
                      <span>Delivered</span>
                      <i>
                        <b style={{ width: '96%' }} />
                      </i>
                      <em>96%</em>
                    </div>
                    <div>
                      <span>Opened</span>
                      <i>
                        <b style={{ width: '48%' }} />
                      </i>
                      <em>48%</em>
                    </div>
                    <div>
                      <span>Booked</span>
                      <i>
                        <b style={{ width: '31%' }} />
                      </i>
                      <em>31%</em>
                    </div>
                  </div>
                </div>
              </article>

              <article className="bento-card bento-inventory">
                <div className="bento-icon">
                  <Boxes />
                </div>
                <h3>Stock that never surprises you.</h3>
                <div className="stock-mini">
                  {[
                    ['Bond Builder No. 3', 8, 12, '#E8674A'],
                    ['Rosemary Scalp Oil', 4, 10, '#C29238'],
                    ['Texture Spray', 41, 15, '#2F7D6D'],
                  ].map(([name, stock, reorder, color]) => (
                    <div key={name as string} className="stock-row">
                      <div>
                        <b>{name}</b>
                        <span>{stock} in stock · reorder at {reorder}</span>
                      </div>
                      <span
                        className="stock-pill"
                        style={{ color: color as string, borderColor: color as string }}
                      >
                        {Number(stock) <= Number(reorder) ? 'Low' : 'Healthy'}
                      </span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="bento-card bento-team">
                <div className="bento-icon">
                  <Layers />
                </div>
                <h3>One pulse. Every location.</h3>
                <p>Compare studios, share clients and standardise the experience without losing local soul.</p>
                <div className="map-mini">
                  <svg viewBox="0 0 300 130" fill="none" aria-hidden="true">
                    <path
                      d="M20 80c40-38 68-18 95-46 20-21 54-16 68 5 17 26 57 13 96 46"
                      stroke="rgba(20,17,15,0.15)"
                      strokeWidth="1.5"
                      strokeDasharray="4 6"
                    />
                    <circle cx="42" cy="81" r="18" fill="#E8674A" fillOpacity="0.14" />
                    <circle cx="42" cy="81" r="6" fill="#E8674A" />
                    <circle cx="142" cy="38" r="18" fill="#2F7D6D" fillOpacity="0.14" />
                    <circle cx="142" cy="38" r="6" fill="#2F7D6D" />
                    <circle cx="252" cy="89" r="18" fill="#7C63B0" fillOpacity="0.14" />
                    <circle cx="252" cy="89" r="6" fill="#7C63B0" />
                  </svg>
                  <div className="map-labels">
                    <span>SoHo</span>
                    <span>Brooklyn</span>
                    <span>Miami</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section modules-section">
          <div className="container">
            <div className="modules-head">
              <div>
                <span className="eyebrow">The full toolkit</span>
                <h2 className="display section-title">Twelve modules. One login.</h2>
              </div>
              <p>
                Start with what you need. Switch on the rest as you grow. Everything shares the same
                client, team and transaction record.
              </p>
            </div>
            <div className="module-grid">
              {moduleCards.map((module, index) => {
                const Icon = module.icon;
                return (
                  <article className="module-card" key={module.title}>
                    <span className="module-index">{String(index + 1).padStart(2, '0')}</span>
                    <div className="module-icon">
                      <Icon />
                    </div>
                    <h3>{module.title}</h3>
                    <p>{module.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section automation-section">
          <div className="container automation-grid">
            <div className="automation-copy">
              <span className="eyebrow">Automation, not artificial</span>
              <h2 className="display section-title">
                No AI.
                <br />
                <em>Just good rules.</em>
              </h2>
              <p>
                SalonPulse is deliberately AI-free. Every reminder, rebook nudge and review request
                is a transparent rule you write and control. Your voice stays your voice. Your client
                data stays yours.
              </p>
              <div className="automation-points">
                <div>
                  <ShieldCheck />
                  <span>
                    <b>Your data is never training data.</b>
                    No models, no scraping, no surprises.
                  </span>
                </div>
                <div>
                  <Zap />
                  <span>
                    <b>See exactly what will send.</b>
                    Preview every message before it leaves.
                  </span>
                </div>
                <div>
                  <Clock3 />
                  <span>
                    <b>Built around your opening hours.</b>
                    Quiet hours, frequency caps and opt-outs respected.
                  </span>
                </div>
              </div>
            </div>
            <div className="automation-cards">
              {[
                ['Appointment reminder', '24h before · SMS + email', '94%', true],
                ['Rebook nudge', '7 days after visit', '31%', true],
                ['Birthday reward', '3 days before birthday', '22%', true],
                ['No-show recovery', 'When marked no-show', '18%', false],
              ].map(([title, trigger, rate, on], index) => (
                <div className={`automation-card${on ? ' on' : ''}`} key={title as string}>
                  <div className="automation-card-top">
                    <span className="automation-node">
                      {index + 1}
                    </span>
                    <span className={`automation-state${on ? ' on' : ''}`}>
                      <i />
                      {on ? 'On' : 'Off'}
                    </span>
                  </div>
                  <b>{title}</b>
                  <span>{trigger}</span>
                  <div className="automation-rate">
                    <Progress value={Number(rate)} color="var(--coral)" height={4} />
                    <em>{rate} conversion</em>
                  </div>
                </div>
              ))}
              <div className="automation-note">
                <ShieldCheck size={14} />
                Every message is plain text you can preview, edit and pause.
              </div>
            </div>
          </div>
        </section>

        <section className="section proof-section" id="stories">
          <div className="container">
            <div className="proof-head">
              <span className="eyebrow">From the floor</span>
              <div className="proof-rating">
                <span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={16} fill="currentColor" />
                  ))}
                </span>
                <b>4.9 / 5</b>
                <em>from 1,240 salon owners</em>
              </div>
            </div>
            <div className="testimonial-grid">
              {testimonials.map((testimonial, index) => (
                <figure className={`testimonial-card${index === 1 ? ' feature' : ''}`} key={testimonial.name}>
                  <div className="testimonial-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <blockquote>“{testimonial.quote}”</blockquote>
                  <figcaption>
                    <Avatar name={testimonial.name} color={testimonial.color} />
                    <div>
                      <b>{testimonial.name}</b>
                      <span>{testimonial.role}</span>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="proof-metrics">
              <div>
                <strong>+24%</strong>
                <span>average revenue lift in year one</span>
              </div>
              <div>
                <strong>11 pts</strong>
                <span>higher rebook rate</span>
              </div>
              <div>
                <strong>-38%</strong>
                <span>fewer no-shows with deposits</span>
              </div>
              <div>
                <strong>6.5 hrs</strong>
                <span>saved per week on admin</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section pricing-section" id="pricing">
          <div className="container">
            <div className="pricing-head">
              <span className="eyebrow">Simple pricing</span>
              <h2 className="display section-title">
                Better business.
                <br />
                <em>Fair price.</em>
              </h2>
              <p>
                One monthly subscription. No commission on your bookings. No long lock-in. Cancel
                whenever you like.
              </p>
            </div>
            <div className="pricing-grid">
              {plans.map((plan) => (
                <article className={`price-card${plan.featured ? ' featured' : ''}`} key={plan.name}>
                  {plan.featured && <span className="plan-flag">Most popular</span>}
                  <div className="plan-top">
                    <h3>{plan.name}</h3>
                    <p>{plan.blurb}</p>
                  </div>
                  <div className="plan-price">
                    {plan.price ? (
                      <>
                        <span>$</span>
                        <strong>{plan.price}</strong>
                        <em>/ month</em>
                      </>
                    ) : (
                      <strong className="custom-price">Custom</strong>
                    )}
                  </div>
                  <span className="plan-billing">{plan.price ? 'per location · billed monthly' : 'tailored to your group'}</span>
                  <Link
                    className={`btn btn-block ${plan.featured ? 'btn-primary' : 'btn-outline'}`}
                    to={plan.price ? '/signup' : '/book'}
                  >
                    {plan.cta}
                    <ArrowRight />
                  </Link>
                  <ul className="plan-features">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <Check />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <p className="pricing-foot">
              All plans include unlimited appointments, client records, email support and data
              export. <Link to="/book">See the client booking experience →</Link>
            </p>
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <div className="container faq-grid">
            <div className="faq-copy">
              <span className="eyebrow">Questions, answered</span>
              <h2 className="display section-title">
                Nice to
                <br />
                <em>meet you.</em>
              </h2>
              <p>
                Still deciding? Talk to a real human who understands salons. No script, no pressure.
              </p>
              <Link to="/book" className="text-link">
                Book a 20-minute walkthrough <ArrowRight />
              </Link>
              <div className="faq-contact">
                <span>Prefer email?</span>
                <a href="mailto:hello@zstech.space">hello@zstech.space</a>
              </div>
            </div>
            <div className="faq-list">
              {faqs.map((faq, index) => (
                <div className={`faq-item${openFaq === index ? ' open' : ''}`} key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    aria-expanded={openFaq === index}
                  >
                    <span>{faq.q}</span>
                    {openFaq === index ? <Minus /> : <Plus />}
                  </button>
                  {openFaq === index && <p>{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-cta-inner">
            <div className="final-cta-copy">
              <span className="eyebrow">Ready when you are</span>
              <h2 className="display">
                Let’s find
                <br />
                <em>your rhythm.</em>
              </h2>
              <p>
                Set up your salon in an afternoon. Bring your real services, team and clients. Feel
                the difference on your first Saturday.
              </p>
              <div className="final-cta-actions">
                <Link className="btn btn-primary btn-lg" to="/signup">
                  Start free trial <ArrowRight />
                </Link>
                <button className="btn btn-outline btn-lg" onClick={() => setDemoOpen(true)}>
                  Book a live demo
                </button>
              </div>
            </div>
            <div className="final-cta-visual">
              <div className="pulse-lines">
                <svg viewBox="0 0 520 260" fill="none" aria-hidden="true">
                  <path
                    d="M0 130h78l18-48 30 96 28-132 32 168 26-110 24 70 20-28h74l16-32 22 64 24-88 26 120 22-72 20 40h80"
                    stroke="var(--coral)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M0 160h78l18-48 30 96 28-132 32 168 26-110 24 70 20-28h74l16-32 22 64 24-88 26 120 22-72 20 40h80"
                    stroke="var(--lime)"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="final-cta-badge">
                <LogoMark />
                <div>
                  <b>salon.zstech.space</b>
                  <span>Your salon, in rhythm.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <span className="pulse-logo light">
                <span className="pulse-mark">
                  <svg viewBox="0 0 32 32" fill="none">
                    <path
                      d="M3 17h5l2.2-6 3.9 13 3.7-17 3.6 14 2.1-4h5.5"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="pulse-word">
                  Salon<span>Pulse</span>
                </span>
              </span>
              <p>
                The operating system for modern salons. Built by ZSTech for the people who make
                people feel good.
              </p>
              <Link to="/app" className="footer-demo-link">
                Open the live demo <ArrowUpRight />
              </Link>
            </div>
            <div className="footer-links">
              <div>
                <h4>Platform</h4>
                <a href="#platform">Calendar</a>
                <a href="#features">Front desk</a>
                <a href="#features">Payments</a>
                <a href="#features">Client CRM</a>
                <a href="#features">Reports</a>
              </div>
              <div>
                <h4>Company</h4>
                <a href="#stories">Stories</a>
                <a href="#pricing">Pricing</a>
                <a href="#faq">FAQ</a>
                <a href="mailto:hello@zstech.space">Contact</a>
                <Link to="/book">Book a demo</Link>
              </div>
              <div>
                <h4>For clients</h4>
                <Link to="/book">Book an appointment</Link>
                <Link to="/portal">Client portal</Link>
                <Link to="/portal">Gift cards</Link>
                <Link to="/portal">Rewards</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} ZSTech. SalonPulse is a product of ZSTech.</span>
            <div>
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
              <a href="#accessibility">Accessibility</a>
              <span className="footer-live">
                <i /> All systems calm
              </span>
            </div>
          </div>
        </div>
      </footer>

      {demoOpen && (
        <DemoModal
          onClose={() => setDemoOpen(false)}
          onSubmit={() => {
            setDemoOpen(false);
            toast('Demo request received. We’ll be in touch within one business day.', 'success');
          }}
        />
      )}

      {tourVideo && (
        <Modal
          title="A 90-second look at SalonPulse"
          description="The live demo is the fastest way to explore. This preview shows the rhythm of a real Saturday."
          onClose={() => setTourVideo(false)}
          wide
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setTourVideo(false)}>
                Close
              </button>
              <Link className="btn btn-primary" to="/app" onClick={() => setTourVideo(false)}>
                Open the live demo <ArrowRight />
              </Link>
            </>
          }
        >
          <div className="video-preview">
            <div className="video-scanline" />
            <div className="video-content">
              <span className="badge badge-lime">LIVE WORKSPACE</span>
              <h3 className="display">The whole salon, in one view.</h3>
              <div className="video-metrics">
                <div>
                  <span>Revenue today</span>
                  <b>$4,286</b>
                </div>
                <div>
                  <span>In the chair</span>
                  <b>7</b>
                </div>
                <div>
                  <span>Rebook rate</span>
                  <b>68%</b>
                </div>
              </div>
              <AreaChart data={revenuePreview} height={150} color="var(--coral)" />
            </div>
            <div className="video-play">
              <Play fill="currentColor" />
            </div>
          </div>
          <p className="video-caption">
            Prefer to click around yourself? The live demo is fully interactive — no signup wall.
          </p>
        </Modal>
      )}
    </div>
  );
}

function LogoMark() {
  return (
    <span className="pulse-mark">
      <svg viewBox="0 0 32 32" fill="none">
        <path
          d="M3 17h5l2.2-6 3.9 13 3.7-17 3.6 14 2.1-4h5.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function CalendarVisual() {
  return (
    <div className="mock-app calendar-mock">
      <div className="mock-top">
        <div>
          <span className="mock-eyebrow">Friday, May 16</span>
          <b>The floor, live</b>
        </div>
        <span className="badge badge-teal">86% booked</span>
      </div>
      <div className="mock-calendar">
        <div className="mock-cal-head">
          <span>Time</span>
          <span>Maya</span>
          <span>Luca</span>
          <span>Sasha</span>
        </div>
        {[
          ['9:00', 'Ava · Cut', '', ''],
          ['10:00', '', 'Jordan · Gloss', ''],
          ['11:00', '', 'Mia · Balayage', 'Priya · Ritual'],
          ['12:00', '', 'Luca · Colour', ''],
          ['13:00', 'Liam · Cut', '', 'Olivia · Volume'],
          ['14:00', '', '', ''],
        ].map(([time, maya, luca, sasha]) => (
          <div className="mock-cal-row" key={time}>
            <span className="mock-time">{time}</span>
            {[maya, luca, sasha].map((cell, index) => (
              <span key={index} className={`mock-slot${cell ? ' filled' : ''} slot-${index}`}>
                {cell && <i>{cell}</i>}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mock-float-card">
        <span className="badge badge-coral">Colour timer</span>
        <b>Mia · 12 min left</b>
        <div className="mock-timer">
          <span style={{ width: '64%' }} />
        </div>
      </div>
    </div>
  );
}

function FrontDeskVisual() {
  return (
    <div className="mock-app frontdesk-mock">
      <div className="mock-top">
        <div>
          <span className="mock-eyebrow">Front desk</span>
          <b>Who’s here now</b>
        </div>
        <span className="badge badge-gold">3 waiting</span>
      </div>
      <div className="queue-mini-head">
        <span>Guest</span>
        <span>Service</span>
        <span>State</span>
      </div>
      {[
        ['Jordan Blake', 'Gloss & Tone', 'Checked in', '#2F7D6D'],
        ['Amara Okafor', 'Curl Architecture', 'Waiting', '#7C63B0'],
        ['Priya Nair', 'Hydrating Ritual', 'In service', '#C29238'],
        ['Ethan Cole', 'Beard Sculpt', 'Ready to pay', '#93573D'],
      ].map(([name, service, status, color]) => (
        <div className="queue-mini-row" key={name}>
          <span>
            <Avatar name={name} color={color} size="sm" />
            <b>{name}</b>
          </span>
          <span>{service}</span>
          <span className={`queue-status status-${status.toLowerCase().replace(/ /g, '-')}`}>
            {status}
          </span>
        </div>
      ))}
      <div className="frontdesk-callout">
        <BellRing size={15} />
        <span>
          <b>Isla is waiting</b>
          <em>Balayage consult · 4 min</em>
        </span>
        <span className="btn btn-sm btn-ink">Seat</span>
      </div>
    </div>
  );
}

function CheckoutVisual() {
  return (
    <div className="mock-app checkout-mock">
      <div className="mock-top">
        <div>
          <span className="mock-eyebrow">Checkout</span>
          <b>Ava Thompson</b>
        </div>
        <span className="badge badge-teal">Chair 1</span>
      </div>
      <div className="checkout-lines">
        {[
          ['Signature Cut & Finish', '$145.00'],
          ['Bond Builder No. 3', '$32.00'],
          ['Ondine Shampoo', '$38.00'],
        ].map(([name, price]) => (
          <div key={name}>
            <span>{name}</span>
            <b>{price}</b>
          </div>
        ))}
        <div className="checkout-tip">
          <span>Tip</span>
          <div>
            <i>15%</i>
            <i className="active">20%</i>
            <i>25%</i>
          </div>
        </div>
        <div className="checkout-total">
          <span>Total</span>
          <b>$246.45</b>
        </div>
      </div>
      <div className="checkout-pay">
        <span>
          <CreditCard size={16} /> Tap, insert or swipe
        </span>
        <b>Pay $246.45</b>
      </div>
      <div className="checkout-foot">
        <span>Receipt by email</span>
        <span>Loyalty +62 pts</span>
      </div>
    </div>
  );
}

function ClientVisual() {
  return (
    <div className="mock-app client-mock">
      <div className="client-mock-head">
        <Avatar name="Ava Thompson" color="#E8674A" size="xl" />
        <div>
          <span className="mock-eyebrow">VIP · Member since 2022</span>
          <b>Ava Thompson</b>
          <span className="client-mock-sub">38 visits · $6,480 lifetime · 1,840 points</span>
        </div>
        <span className="badge badge-coral">Rebook in 5 weeks</span>
      </div>
      <div className="client-mock-stats">
        <div>
          <span>Avg. ticket</span>
          <b>$171</b>
        </div>
        <div>
          <span>Visit cadence</span>
          <b>6.2 wks</b>
        </div>
        <div>
          <span>Products</span>
          <b>4</b>
        </div>
      </div>
      <div className="client-mock-note">
        <span>COLOUR FORMULA · 21 DAYS AGO</span>
        <p>Base 6N + 7.4 · 20g developer 10vol · 35 min</p>
        <em>Luca Moretti</em>
      </div>
      <div className="client-mock-note">
        <span>PREFERENCE</span>
        <p>Quiet appointments. Oat milk latte. Books 6 weeks ahead.</p>
      </div>
      <div className="client-mock-timeline">
        <span>Last visit</span>
        <b>Signature Cut & Finish</b>
        <em>Apr 25 · Maya Chen · $145</em>
      </div>
    </div>
  );
}

function DemoModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: () => void }) {
  const [step, setStep] = useState(1);
  return (
    <Modal
      title={step === 1 ? 'Book a live walkthrough' : 'One last thing'}
      description={
        step === 1
          ? '20 minutes, screen-shared, built around your salon. No slides.'
          : 'Where should we send the confirmation?'
      }
      onClose={onClose}
      footer={
        step === 1 ? (
          <>
            <button className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => setStep(2)} type="button">
              Continue <ArrowRight />
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-outline" onClick={() => setStep(1)} type="button">
              Back
            </button>
            <button className="btn btn-primary" onClick={onSubmit} type="button">
              Request demo <Check />
            </button>
          </>
        )
      }
    >
      {step === 1 ? (
        <div className="demo-form">
          <div className="form-row">
            <div className="field">
              <label htmlFor="demo-name">Your name</label>
              <input id="demo-name" className="input" placeholder="Jordan Lee" />
            </div>
            <div className="field">
              <label htmlFor="demo-salon">Salon name</label>
              <input id="demo-salon" className="input" placeholder="The Gilded Room" />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="demo-email">Work email</label>
              <input id="demo-email" className="input" type="email" placeholder="jordan@salon.com" />
            </div>
            <div className="field">
              <label htmlFor="demo-size">Team size</label>
              <select id="demo-size" className="select">
                <option>Just me</option>
                <option>2–5 people</option>
                <option>6–15 people</option>
                <option>16–40 people</option>
                <option>40+ / multi-location</option>
              </select>
            </div>
          </div>
          <div className="demo-notice">
            <ShieldCheck size={15} />
            We’ll never share your details. Ever.
          </div>
        </div>
      ) : (
        <div className="demo-form">
          <div className="demo-time-grid">
            {['Tue 10:00', 'Tue 14:30', 'Wed 09:00', 'Wed 16:00', 'Thu 11:30', 'Fri 15:00'].map(
              (slot, index) => (
                <button
                  key={slot}
                  type="button"
                  className={`demo-time${index === 2 ? ' active' : ''}`}
                >
                  <Clock3 size={14} />
                  {slot}
                </button>
              ),
            )}
          </div>
          <div className="field">
            <label htmlFor="demo-notes">Anything we should know?</label>
            <textarea
              id="demo-notes"
              className="textarea"
              placeholder="We run 3 locations and use two different systems today…"
            />
          </div>
        </div>
      )}
    </Modal>
  );
}

export function formatPricing(value: number) {
  return currency(value);
}
