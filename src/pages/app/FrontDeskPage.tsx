import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CalendarPlus,
  Check,
  Clock3,
  Coffee,
  CreditCard,
  DoorOpen,
  MessageSquare,
  Plus,
  Scissors,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Avatar, PageHeader, SearchInput, StatusBadge } from '../../components/ui';
import { NewAppointmentModal } from '../../components/NewAppointmentModal';
import { currency, minutesFromTime, timeLabel, TODAY } from '../../lib';

const columns = [
  { id: 'Waiting', label: 'Waiting', hint: 'Needs a chair' },
  { id: 'Checked in', label: 'Checked in', hint: 'Ready when you are' },
  { id: 'In service', label: 'In service', hint: 'On the floor' },
  { id: 'Ready to pay', label: 'Ready to pay', hint: 'Close the ticket' },
] as const;

export function FrontDeskPage() {
  const {
    queue,
    updateQueueStatus,
    appointments,
    checkInAppointment,
    clients,
    staff,
    toast,
  } = useSalon();
  const [query, setQuery] = useState('');
  const [newOpen, setNewOpen] = useState(false);

  const arrivals = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.date === TODAY)
        .sort((a, b) => minutesFromTime(a.start) - minutesFromTime(b.start)),
    [appointments],
  );

  const filteredQueue = queue.filter(
    (entry) =>
      entry.clientName.toLowerCase().includes(query.toLowerCase()) ||
      entry.service.toLowerCase().includes(query.toLowerCase()),
  );

  const advance = (id: string, current: string) => {
    const order = ['Waiting', 'Checked in', 'In service', 'Ready to pay'];
    const index = order.indexOf(current);
    const next = order[Math.min(order.length - 1, index + 1)] as (typeof columns)[number]['id'];
    updateQueueStatus(id, next);
    toast(
      next === 'In service'
        ? 'Service started. The floor view is updated.'
        : next === 'Ready to pay'
          ? 'Sent to checkout. Ticket is ready.'
          : 'Guest moved to the next step.',
      'info',
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Who’s here"
        title="Everyone, in the right place."
        description="A calm front desk is a rhythm, not a queue. Check guests in, seat them, and keep the floor moving."
        actions={
          <>
            <Link className="btn btn-outline" to="/app/pos">
              <CreditCard /> Open checkout
            </Link>
            <button className="btn btn-primary" onClick={() => setNewOpen(true)}>
              <Plus /> Walk-in
            </button>
          </>
        }
      />

      <div className="frontdesk-hero">
        <div className="frontdesk-now">
          <span className="live-ring" />
          <div>
            <span className="frontdesk-live">Live now</span>
            <b>7 guests are in the salon</b>
            <em>3 waiting · 3 in service · 1 ready to pay</em>
          </div>
        </div>
        <div className="frontdesk-hero-stats">
          <div>
            <span>Avg. wait</span>
            <b>6 min</b>
          </div>
          <div>
            <span>Chairs free</span>
            <b>2</b>
          </div>
          <div>
            <span>Next arrival</span>
            <b>10:15</b>
          </div>
          <div>
            <span>Day notes</span>
            <b>2</b>
          </div>
        </div>
        <div className="frontdesk-call">
          <MessageSquare />
          <span>
            <b>Isla Bennett</b>
            <em>waiting for a balayage gap</em>
          </span>
          <button className="btn btn-lime btn-sm" onClick={() => toast('Isla notified that a 12:00 gap just opened.', 'success')}>
            Notify <ArrowRight />
          </button>
        </div>
      </div>

      <div className="queue-toolbar">
        <SearchInput value={query} onChange={setQuery} placeholder="Find a guest in the queue" />
        <div className="queue-toolbar-right">
          <span><span className="dot" style={{ background: 'var(--gold)' }} /> Waiting 2</span>
          <span><span className="dot" style={{ background: 'var(--plum)' }} /> In service 3</span>
          <span><span className="dot" style={{ background: 'var(--teal)' }} /> Checkout 1</span>
          <button className="btn btn-ghost btn-sm" onClick={() => toast('Queue printout sent to the front desk printer.', 'info')}>
            <BellRing /> Print queue
          </button>
        </div>
      </div>

      <div className="kanban">
        {columns.map((column) => {
          const entries = filteredQueue.filter((entry) => entry.status === column.id);
          return (
            <section className={`kanban-col col-${column.id.toLowerCase().replace(/ /g, '-')}`} key={column.id}>
              <div className="kanban-head">
                <div>
                  <h2>{column.label}</h2>
                  <span>{column.hint}</span>
                </div>
                <b>{entries.length}</b>
              </div>
              <div className="kanban-body">
                {entries.map((entry) => (
                  <article className="queue-card" key={entry.id}>
                    <div className="queue-card-top">
                      <Avatar name={entry.clientName} color={entry.color} />
                      <div>
                        <b>{entry.clientName}</b>
                        <span>{entry.service}</span>
                      </div>
                      <span className="queue-wait">{entry.waitingSince}</span>
                    </div>
                    <div className="queue-card-meta">
                      <span><Scissors /> {entry.staffName}</span>
                      <span><Clock3 /> 6 min</span>
                    </div>
                    <div className="queue-card-actions">
                      <button
                        className="btn btn-sm btn-ink"
                        onClick={() => advance(entry.id, entry.status)}
                        disabled={entry.status === 'Ready to pay'}
                      >
                        {entry.status === 'Waiting' && <><UserCheck /> Check in</>}
                        {entry.status === 'Checked in' && <><Scissors /> Seat</>}
                        {entry.status === 'In service' && <><Check /> Send to pay</>}
                        {entry.status === 'Ready to pay' && <><CreditCard /> At checkout</>}
                      </button>
                      <button
                        className="icon-btn"
                        onClick={() => toast(`Message sent to ${entry.clientName.split(' ')[0]}.`, 'info')}
                        aria-label="Message"
                      >
                        <MessageSquare />
                      </button>
                    </div>
                  </article>
                ))}
                {entries.length === 0 && (
                  <div className="queue-empty">
                    <Check />
                    <span>All clear</span>
                  </div>
                )}
                {column.id === 'Waiting' && (
                  <button className="kanban-add" onClick={() => setNewOpen(true)}>
                    <Plus /> Add walk-in
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <div className="frontdesk-lower">
        <section className="panel arrivals-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Today</span>
              <h2>Arrivals & departures</h2>
            </div>
            <Link className="panel-link" to="/app/calendar">
              Open calendar <ArrowRight />
            </Link>
          </div>
          <div className="arrivals-list">
            {arrivals.map((appointment) => {
              const client = clients.find((item) => item.id === appointment.clientId);
              return (
                <div className={`arrival-row${appointment.status === 'completed' ? ' completed' : ''}`} key={appointment.id}>
                  <span className="arrival-time">{timeLabel(appointment.start)}</span>
                  <Avatar name={appointment.clientName} color={client?.color} size="sm" />
                  <span className="arrival-main">
                    <b>{appointment.clientName}</b>
                    <em>{appointment.serviceName} · {appointment.staffName}</em>
                  </span>
                  <StatusBadge status={appointment.status} />
                  {appointment.status === 'confirmed' ? (
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => checkInAppointment(appointment.id)}
                    >
                      Check in
                    </button>
                  ) : (
                    <span className="arrival-price">{currency(appointment.price)}</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel rooms-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Spaces</span>
              <h2>Rooms & resources</h2>
            </div>
            <button className="panel-link" onClick={() => toast('Resource view refreshed.', 'info')}>
              <Coffee /> Reset
            </button>
          </div>
          <div className="room-list">
            {[
              { name: 'Skin Room 1', status: 'In service', who: 'Noah W.', color: 'var(--plum)' },
              { name: 'Skin Room 2', status: 'Ready', who: 'Free until 3:00', color: 'var(--teal)' },
              { name: 'Colour Bar 1', status: 'In service', who: 'Jordan B.', color: 'var(--gold)' },
              { name: 'Colour Bar 2', status: 'Setup', who: 'Mia at 11:00', color: 'var(--blue)' },
              { name: 'Nail Bar 1', status: 'Ready', who: 'Free until 12:00', color: 'var(--teal)' },
              { name: 'Bridal Suite', status: 'Reserved', who: 'Zara · 5:30', color: 'var(--coral)' },
            ].map((room) => (
              <div className="room-row" key={room.name}>
                <span className="room-icon" style={{ color: room.color }}>
                  <DoorOpen />
                </span>
                <div>
                  <b>{room.name}</b>
                  <span>{room.who}</span>
                </div>
                <span className="room-status" style={{ color: room.color }}>
                  <i style={{ background: room.color }} />
                  {room.status}
                </span>
              </div>
            ))}
          </div>
          <div className="room-foot">
            <span><Users /> 4 team on floor</span>
            <span><Clock3 /> 6 min avg. wait</span>
          </div>
        </section>
      </div>

      {newOpen && <NewAppointmentModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
