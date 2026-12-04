import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Scissors,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import { useSalon } from '../store';
import { Avatar, Logo } from '../components/ui';
import { addDays, currency, dateKey, dayKey, prettyDate, timeLabel } from '../lib';
import type { Service, Staff } from '../types';

const steps = ['Service', 'Artist', 'Time', 'Details'] as const;
const times = ['9:00', '9:45', '10:30', '11:15', '12:00', '13:30', '14:15', '15:00', '16:30', '17:15', '18:00'];

export function BookingPage() {
  const { services, staff, addClient, addAppointment, toast } = useSalon();
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState('All');
  const [service, setService] = useState<Service | null>(null);
  const [artist, setArtist] = useState<Staff | null>(null);
  const [date, setDate] = useState(dayKey(1));
  const [time, setTime] = useState('10:30');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [confirmed, setConfirmed] = useState<{ code: string; date: string; time: string } | null>(null);

  const dates = useMemo(() => Array.from({ length: 8 }, (_, index) => dayKey(index + 1)), []);
  const onlineServices = services.filter((item) => item.online);
  const categories = ['All', ...new Set(onlineServices.map((item) => item.category))];
  const filtered = onlineServices.filter((item) => category === 'All' || item.category === category);
  const availableStaff = artist
    ? staff
    : staff.filter((member) => member.role !== 'Front of house');

  const canContinue =
    (step === 0 && service) ||
    (step === 1 && artist) ||
    (step === 2 && date && time) ||
    (step === 3 && name && email && phone && agreed);

  const confirmBooking = () => {
    if (!service || !artist) return;
    const client = addClient({
      name,
      email,
      phone,
      tags: ['New'],
      lastVisit: dateKey(),
      notes: notes || 'Booked online through the SalonPulse booking page.',
    });
    addAppointment({
      clientId: client.id,
      clientName: client.name,
      serviceId: service.id,
      serviceName: service.name,
      staffId: artist.id,
      staffName: artist.name,
      date,
      start: time,
      duration: service.duration,
      price: service.price,
      status: 'confirmed',
      room: artist.id === 'ines' ? 'Skin Room 1' : artist.id === 'nia' ? 'Nail Bar 1' : 'Chair 1',
      notes,
      source: 'Online',
      depositPaid: service.price > 200,
    });
    setConfirmed({ code: `SP-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, date, time });
    toast('Appointment confirmed. Confirmation email sent.');
  };

  if (confirmed) {
    return (
      <div className="booking-page">
        <BookingHeader />
        <main className="booking-confirm">
          <div className="confirm-card">
            <span className="confirm-check"><Check /></span>
            <span className="eyebrow">You’re booked</span>
            <h1 className="display">See you soon, {name.split(' ')[0]}.</h1>
            <p>Your appointment is confirmed. A little confirmation is on its way to {email}.</p>
            <div className="confirm-summary">
              <div className="confirm-date">
                <span>{prettyDate(confirmed.date, { month: 'short' })}</span>
                <b>{prettyDate(confirmed.date, { day: 'numeric' })}</b>
                <em>{prettyDate(confirmed.date, { weekday: 'long' })}</em>
              </div>
              <div className="confirm-details">
                <span>YOUR APPOINTMENT</span>
                <h2>{service?.name}</h2>
                <div><Clock3 /> {timeLabel(confirmed.time)} · {service?.duration} min</div>
                <div><User /> with {artist?.name}</div>
                <div><MapPin /> The Gilded Room, 118 Prince St</div>
              </div>
              <div className="confirm-price">
                <span>TOTAL</span>
                <b>{currency(service?.price ?? 0)}</b>
                <em>{service && service.price > 200 ? 'Deposit paid' : 'Pay in salon'}</em>
              </div>
            </div>
            <div className="confirm-actions">
              <Link to="/portal" className="btn btn-primary">Open my portal <ArrowRight /></Link>
              <button className="btn btn-outline" onClick={() => window.print()}>Add to calendar</button>
            </div>
            <div className="confirm-code">
              <span>Booking reference</span>
              <b className="mono">{confirmed.code}</b>
            </div>
            <div className="confirm-note">
              <ShieldCheck />
              <span>Need to change something? Use the link in your email or call us at +1 (212) 555-0140.</span>
            </div>
          </div>
        </main>
        <BookingFooter />
      </div>
    );
  }

  return (
    <div className="booking-page">
      <BookingHeader />
      <main className="booking-main">
        <div className="container">
        <div className="booking-intro">
          <span className="eyebrow">Book at The Gilded Room</span>
          <h1 className="display">A little time, <em>just for you.</em></h1>
          <p>Choose your service, your artist and a time that fits. It takes about a minute.</p>
        </div>

        <div className="booking-layout">
          <section className="booking-flow">
            <div className="booking-steps">
              {steps.map((label, index) => (
                <div className={`booking-step${index === step ? ' active' : ''}${index < step ? ' done' : ''}`} key={label}>
                  <span>{index < step ? <Check /> : index + 1}</span>
                  <b>{label}</b>
                  {index < steps.length - 1 && <i />}
                </div>
              ))}
            </div>

            {step === 0 && (
              <div className="booking-panel">
                <div className="booking-panel-head">
                  <h2>What are you in the mood for?</h2>
                  <span>{onlineServices.length} services</span>
                </div>
                <div className="booking-categories">
                  {categories.map((item) => (
                    <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>
                  ))}
                </div>
                <div className="booking-services">
                  {filtered.map((item) => (
                    <button
                      key={item.id}
                      className={`booking-service${service?.id === item.id ? ' active' : ''}`}
                      onClick={() => { setService(item); setArtist(null); }}
                    >
                      <span className="booking-service-icon"><Scissors /></span>
                      <div>
                        <b>{item.name}</b>
                        <span>{item.description}</span>
                        <em><Clock3 /> {item.duration} min</em>
                      </div>
                      <div className="booking-service-price">
                        <b>{currency(item.price)}</b>
                        {service?.id === item.id ? <span className="booking-selected"><Check /></span> : <ChevronRight />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="booking-panel">
                <div className="booking-panel-head">
                  <h2>Who would you like to see?</h2>
                  <span>Choose your artist</span>
                </div>
                <div className="booking-artists">
                  {availableStaff.map((member) => (
                    <button
                      key={member.id}
                      className={`booking-artist${artist?.id === member.id ? ' active' : ''}`}
                      onClick={() => setArtist(member)}
                    >
                      <Avatar name={member.name} color={member.color} size="lg" />
                      <b>{member.name}</b>
                      <span>{member.role}</span>
                      <em><Star size={11} fill="currentColor" /> {member.rating} · {member.services[0] ?? 'All services'}</em>
                      {artist?.id === member.id && <span className="booking-selected"><Check /></span>}
                    </button>
                  ))}
                </div>
                <button className="booking-any" onClick={() => setArtist(staff[0])}>
                  <span className="booking-any-icon"><User /></span>
                  <span><b>No preference</b><em>We’ll match you with the best available artist.</em></span>
                  <ChevronRight />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="booking-panel">
                <div className="booking-panel-head">
                  <h2>When works for you?</h2>
                  <span>{service?.duration} minutes</span>
                </div>
                <div className="booking-dates">
                  {dates.map((item) => (
                    <button key={item} className={date === item ? 'active' : ''} onClick={() => setDate(item)}>
                      <span>{prettyDate(item, { weekday: 'short' })}</span>
                      <b>{prettyDate(item, { day: 'numeric' })}</b>
                      <em>{prettyDate(item, { month: 'short' })}</em>
                    </button>
                  ))}
                </div>
                <div className="booking-times">
                  {times.map((slot, index) => (
                    <button
                      key={slot}
                      className={time === slot ? 'active' : ''}
                      disabled={index === 5 || index === 9}
                      onClick={() => setTime(slot)}
                    >
                      {timeLabel(slot)}
                      {index === 5 || index === 9 ? <span>Full</span> : null}
                    </button>
                  ))}
                </div>
                <div className="booking-timezone">
                  <Clock3 /> All times are Eastern Time (EST)
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="booking-panel">
                <div className="booking-panel-head">
                  <h2>Almost there.</h2>
                  <span>No account needed</span>
                </div>
                <div className="booking-details-form">
                  <div className="field">
                    <label htmlFor="book-name">Full name</label>
                    <input id="book-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ava Thompson" />
                  </div>
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="book-email">Email</label>
                      <input id="book-email" className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ava@email.com" />
                    </div>
                    <div className="field">
                      <label htmlFor="book-phone">Mobile</label>
                      <input id="book-phone" className="input" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 (917) 555-0128" />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="book-notes">Anything we should know?</label>
                    <textarea id="book-notes" className="textarea" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Allergies, occasion, parking questions…" />
                  </div>
                  <label className="checkbox booking-consent">
                    <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
                    I agree to the 24-hour cancellation policy and to SalonPulse storing my details for this booking.
                  </label>
                  {service && service.price > 200 && (
                    <div className="booking-deposit">
                      <ShieldCheck />
                      <span><b>A 20% deposit will be taken</b> to hold this appointment. It comes off your final bill.</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="booking-nav">
              <button className="btn btn-outline" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
                <ArrowLeft /> Back
              </button>
              {step < 3 ? (
                <button className="btn btn-primary" onClick={() => setStep((value) => Math.min(3, value + 1))} disabled={!canContinue}>
                  Continue <ArrowRight />
                </button>
              ) : (
                <button className="btn btn-primary" onClick={confirmBooking} disabled={!canContinue}>
                  Confirm booking <Check />
                </button>
              )}
            </div>
          </section>

          <aside className="booking-summary">
            <span className="booking-summary-label">YOUR APPOINTMENT</span>
            <div className="booking-summary-salon">The Gilded Room</div>
            <div className="booking-summary-location"><MapPin /> 118 Prince St, New York</div>
            <hr />
            {service ? (
              <>
                <div className="booking-summary-service">
                  <span className="booking-summary-icon"><Scissors /></span>
                  <div><b>{service.name}</b><span>{service.duration} min · {service.category}</span></div>
                  <b>{currency(service.price)}</b>
                </div>
                <div className="booking-summary-row"><CalendarDays /><span>{prettyDate(date, { weekday: 'long', month: 'long', day: 'numeric' })}</span></div>
                <div className="booking-summary-row"><Clock3 /><span>{timeLabel(time)}</span></div>
                <div className="booking-summary-row"><User /><span>{artist?.name ?? 'Artist to be selected'}</span></div>
              </>
            ) : (
              <div className="booking-summary-empty">
                <Scissors />
                <b>Nothing selected yet</b>
                <span>Your appointment details will appear here.</span>
              </div>
            )}
            <hr />
            <div className="booking-summary-total"><span>Total</span><b>{currency(service?.price ?? 0)}</b></div>
            <div className="booking-summary-deposit">{service && service.price > 200 ? '20% deposit today · rest in salon' : 'No deposit needed'}</div>
            <div className="booking-summary-trust">
              <span><ShieldCheck /> Secure booking</span>
              <span><Star /> 4.9 on Google</span>
            </div>
          </aside>
        </div>
        </div>
      </main>
      <BookingFooter />
    </div>
  );
}

function BookingHeader() {
  return (
    <header className="booking-header">
      <div className="container booking-header-inner">
        <Link to="/"><Logo /></Link>
        <div className="booking-header-links">
          <span><MapPin /> SoHo, New York</span>
          <Link to="/portal">My bookings</Link>
          <Link to="/" className="btn btn-sm btn-outline">Back to site</Link>
        </div>
      </div>
    </header>
  );
}

function BookingFooter() {
  return (
    <footer className="booking-footer">
      <div className="container">
        <span>Powered by <b>SalonPulse</b> · salon.zstech.space</span>
        <span>Questions? <a href="tel:+12125550140">+1 (212) 555-0140</a></span>
      </div>
    </footer>
  );
}
