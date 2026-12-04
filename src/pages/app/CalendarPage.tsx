import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Phone,
  Plus,
  RefreshCw,
  Scissors,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Avatar, Drawer, PageHeader, SearchInput, StatusBadge } from '../../components/ui';
import { NewAppointmentModal } from '../../components/NewAppointmentModal';
import {
  addDays,
  currency,
  dateKey,
  dayKey,
  minutesFromTime,
  prettyDate,
  timeLabel,
  TODAY,
  weekdayShort,
} from '../../lib';
import type { Appointment } from '../../types';

const DAY_START = 9 * 60;
const DAY_END = 20 * 60;
const PX_PER_MIN = 1.05;
const HOURS = Array.from({ length: 11 }, (_, index) => 9 + index);

const statusClass: Record<Appointment['status'], string> = {
  confirmed: 'blue',
  'checked-in': 'gold',
  'in-service': 'plum',
  completed: 'teal',
  cancelled: 'muted',
  'no-show': 'coral',
};

export function CalendarPage() {
  const { appointments, staff, clients, services, setAppointmentStatus, checkInAppointment, toast } =
    useSalon();
  const [params, setParams] = useSearchParams();
  const [date, setDate] = useState(TODAY);
  const [view, setView] = useState<'day' | 'week'>('day');
  const [staffFilter, setStaffFilter] = useState('all');
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [newOpen, setNewOpen] = useState(params.get('new') === '1');
  const [prefill, setPrefill] = useState<{ date?: string; staff?: string; time?: string }>({});
  const [query, setQuery] = useState('');
  const [showWaitlist, setShowWaitlist] = useState(true);
  const navigate = useNavigate();

  const staffOnFloor = staff.filter((member) => staffFilter === 'all' || member.id === staffFilter);
  const dayAppointments = appointments
    .filter((appointment) => appointment.date === date)
    .filter((appointment) => staffFilter === 'all' || appointment.staffId === staffFilter);
  const filtered = dayAppointments.filter(
    (appointment) =>
      appointment.clientName.toLowerCase().includes(query.toLowerCase()) ||
      appointment.serviceName.toLowerCase().includes(query.toLowerCase()),
  );
  const totalValue = dayAppointments.reduce((sum, appointment) => sum + appointment.price, 0);
  const bookedMinutes = dayAppointments
    .filter((appointment) => appointment.status !== 'cancelled' && appointment.status !== 'no-show')
    .reduce((sum, appointment) => sum + appointment.duration, 0);
  const capacityMinutes = staffOnFloor.length * (DAY_END - DAY_START);
  const utilisation = Math.round((bookedMinutes / Math.max(1, capacityMinutes)) * 100);

  const weekDays = useMemo(() => {
    const base = new Date(`${date}T12:00:00`);
    const day = base.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const monday = addDays(base, mondayOffset);
    return Array.from({ length: 7 }, (_, index) => dateKey(addDays(monday, index)));
  }, [date]);

  const openNew = (values: { date?: string; staff?: string; time?: string } = {}) => {
    setPrefill(values);
    setNewOpen(true);
  };

  const shiftDate = (amount: number) => {
    const base = new Date(`${date}T12:00:00`);
    setDate(dateKey(addDays(base, amount)));
  };

  const changeStatus = (appointment: Appointment, status: Appointment['status']) => {
    setAppointmentStatus(appointment.id, status);
    setSelected({ ...appointment, status });
    toast(
      status === 'in-service'
        ? `${appointment.clientName} is in the chair.`
        : status === 'completed'
          ? `${appointment.clientName} is finished. Ready for checkout.`
          : status === 'no-show'
            ? `${appointment.clientName} marked as a no-show.`
            : 'Appointment updated.',
      status === 'no-show' ? 'warn' : 'success',
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Appointments"
        title="The floor, in time."
        description="See who is booked and when. Click an appointment to view the client, check them in or change the time."
        actions={
          <>
            <div className="tabs">
              <button className={view === 'day' ? 'active' : ''} onClick={() => setView('day')}>
                Day
              </button>
              <button className={view === 'week' ? 'active' : ''} onClick={() => setView('week')}>
                Week
              </button>
            </div>
            <button className="btn btn-outline" onClick={() => openNew({ date })}>
              <Plus /> Add
            </button>
            <button className="btn btn-primary" onClick={() => openNew({ date })}>
              <CalendarPlus /> New appointment
            </button>
          </>
        }
      />

      <div className="calendar-toolbar">
        <div className="cal-date-nav">
          <button className="icon-btn" onClick={() => shiftDate(view === 'day' ? -1 : -7)} aria-label="Previous">
            <ChevronLeft />
          </button>
          <button className="cal-date-display" onClick={() => setDate(TODAY)}>
            <span>{view === 'day' ? weekdayShort(date) : 'Week of'}</span>
            <b>{prettyDate(date, { month: 'long', day: 'numeric' })}</b>
            {date === TODAY && <em>Today</em>}
          </button>
          <button className="icon-btn" onClick={() => shiftDate(view === 'day' ? 1 : 7)} aria-label="Next">
            <ChevronRight />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setDate(TODAY)}>
            Today
          </button>
        </div>
        <div className="cal-toolbar-right">
          <SearchInput value={query} onChange={setQuery} placeholder="Find a client or service" />
          <select className="select cal-staff-filter" value={staffFilter} onChange={(event) => setStaffFilter(event.target.value)}>
            <option value="all">All team</option>
            {staff.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          <button className="icon-btn" onClick={() => navigate('/app/front-desk')} aria-label="Front desk">
            <Users />
          </button>
        </div>
      </div>

      <div className="calendar-stats">
        <div>
          <span>Appointments</span>
          <b>{dayAppointments.length}</b>
        </div>
        <div>
          <span>Projected</span>
          <b>{currency(totalValue)}</b>
        </div>
        <div>
          <span>Booked</span>
          <b>{utilisation}%</b>
        </div>
        <div>
          <span>In chairs</span>
          <b>{dayAppointments.filter((appointment) => appointment.status === 'in-service').length}</b>
        </div>
        <div>
          <span>Waitlist</span>
          <b>2</b>
        </div>
        <LinkPill to="/app/front-desk" />
      </div>

      {view === 'day' ? (
        <div className="calendar-wrap">
          <div className="calendar-scroll">
            <div className="cal-head" style={{ gridTemplateColumns: `64px repeat(${staffOnFloor.length}, minmax(170px, 1fr))` }}>
              <div className="cal-time-head">Time</div>
              {staffOnFloor.map((member) => (
                <div className="cal-staff-head" key={member.id}>
                  <Avatar name={member.name} color={member.color} size="sm" />
                  <div>
                    <b>{member.name}</b>
                    <span>{member.role}</span>
                  </div>
                  <span className={`member-status ${member.status}`} title={member.status}>
                    <i />
                  </span>
                </div>
              ))}
            </div>

            <div
              className="cal-body"
              style={{ gridTemplateColumns: `64px repeat(${staffOnFloor.length}, minmax(170px, 1fr))` }}
            >
              <div className="cal-times">
                {HOURS.map((hour) => (
                  <div className="cal-time-cell" key={hour} style={{ height: 60 * PX_PER_MIN }}>
                    <span>{hour > 12 ? hour - 12 : hour}:00</span>
                    <em>{hour >= 12 ? 'PM' : 'AM'}</em>
                  </div>
                ))}
              </div>
              {staffOnFloor.map((member) => {
                const appointmentsForMember = filtered.filter((appointment) => appointment.staffId === member.id);
                return (
                  <div
                    className="cal-column"
                    key={member.id}
                    style={{ height: (DAY_END - DAY_START) * PX_PER_MIN }}
                    onClick={(event) => {
                      if (event.target !== event.currentTarget) return;
                      const rect = event.currentTarget.getBoundingClientRect();
                      const minutes = DAY_START + (event.clientY - rect.top) / PX_PER_MIN;
                      const rounded = Math.round(minutes / 15) * 15;
                      openNew({ date, staff: member.id, time: `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}` });
                    }}
                    role="presentation"
                  >
                    {appointmentsForMember.map((appointment) => {
                      const top = (minutesFromTime(appointment.start) - DAY_START) * PX_PER_MIN;
                      const height = Math.max(38, appointment.duration * PX_PER_MIN);
                      return (
                        <button
                          key={appointment.id}
                          className={`cal-event status-${statusClass[appointment.status]}`}
                          style={{
                            top,
                            height,
                            background: `color-mix(in srgb, ${member.color} 14%, white)`,
                            borderColor: `color-mix(in srgb, ${member.color} 35%, white)`,
                            color: member.color,
                          }}
                          onClick={() => setSelected(appointment)}
                        >
                          <span className="cal-event-time">{timeLabel(appointment.start)}</span>
                          <b>{appointment.clientName}</b>
                          <em>{appointment.serviceName}</em>
                          {height > 70 && (
                            <span className="cal-event-meta">
                              <Clock3 /> {appointment.duration}m · {appointment.room}
                            </span>
                          )}
                          <i className="cal-event-status" />
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="week-grid">
          {weekDays.map((day) => {
            const dayAppts = appointments.filter(
              (appointment) =>
                appointment.date === day && (staffFilter === 'all' || appointment.staffId === staffFilter),
            );
            return (
              <div className={`week-col${day === TODAY ? ' today' : ''}`} key={day}>
                <div className="week-col-head">
                  <span>{weekdayShort(day)}</span>
                  <b>{Number(day.slice(-2))}</b>
                  <em>{dayAppts.length} appts</em>
                </div>
                <div className="week-col-body">
                  {dayAppts
                    .sort((a, b) => minutesFromTime(a.start) - minutesFromTime(b.start))
                    .map((appointment) => {
                      const client = clients.find((item) => item.id === appointment.clientId);
                      return (
                        <button
                          key={appointment.id}
                          className="week-event"
                          style={{
                            borderLeftColor: staff.find((item) => item.id === appointment.staffId)?.color,
                          }}
                          onClick={() => setSelected(appointment)}
                        >
                          <span>{timeLabel(appointment.start)}</span>
                          <b>{appointment.clientName}</b>
                          <em>{appointment.serviceName}</em>
                          <div>
                            <Avatar name={appointment.clientName} color={client?.color} size="sm" />
                            <span>{currency(appointment.price)}</span>
                          </div>
                        </button>
                      );
                    })}
                  <button className="week-add" onClick={() => openNew({ date: day })}>
                    <Plus /> Add appointment
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showWaitlist && (
        <div className="waitlist-bar">
          <div>
            <span className="badge badge-gold">Waitlist</span>
            <b>2 guests are ready for a gap</b>
            <span>Isla Bennett · Saturday after 2pm · Balayage</span>
          </div>
          <div>
            <button className="btn btn-outline btn-sm" onClick={() => toast('Waitlist notifications sent to both guests.', 'info')}>
              <MessageSquare /> Notify
            </button>
            <button className="icon-btn" onClick={() => setShowWaitlist(false)} aria-label="Close waitlist">
              <X />
            </button>
          </div>
        </div>
      )}

      {selected && (
        <Drawer
          title={selected.clientName}
          subtitle={`${selected.serviceName} · ${timeLabel(selected.start)}`}
          onClose={() => setSelected(null)}
          wide
        >
          <AppointmentDetail
            appointment={selected}
            onStatus={changeStatus}
            onCheckIn={() => {
              checkInAppointment(selected.id);
              setSelected({ ...selected, status: 'checked-in' });
            }}
            onViewClient={() => navigate('/app/clients')}
            onClose={() => setSelected(null)}
          />
        </Drawer>
      )}

      {newOpen && (
        <NewAppointmentModal
          onClose={() => {
            setNewOpen(false);
            setParams({});
          }}
          defaultDate={prefill.date}
          defaultStaff={prefill.staff}
          defaultTime={prefill.time}
        />
      )}
      {!newOpen && params.get('new') === '1' && (
        <NewAppointmentModal
          onClose={() => {
            setNewOpen(false);
            setParams({});
          }}
          defaultDate={date}
        />
      )}
    </>
  );
}

function LinkPill({ to }: { to: string }) {
  const navigate = useNavigate();
  return (
    <button className="cal-gap-button" onClick={() => navigate(to)}>
      <Sparkles /> Find a gap
    </button>
  );
}

function AppointmentDetail({
  appointment,
  onStatus,
  onCheckIn,
  onViewClient,
  onClose,
}: {
  appointment: Appointment;
  onStatus: (appointment: Appointment, status: Appointment['status']) => void;
  onCheckIn: () => void;
  onViewClient: () => void;
  onClose: () => void;
}) {
  const { clients, staff, toast } = useSalon();
  const client = clients.find((item) => item.id === appointment.clientId);
  const member = staff.find((item) => item.id === appointment.staffId);
  const service = useSalon().services.find((item) => item.id === appointment.serviceId);

  return (
    <>
      <div className="drawer-client-head">
        <Avatar name={appointment.clientName} color={client?.color} size="xl" />
        <div>
          <div className="drawer-client-tags">
            {client?.tags.map((tag) => <span className="badge" key={tag}>{tag}</span>)}
            <StatusBadge status={appointment.status} />
          </div>
          <span>{client?.phone}</span>
          <em>{client?.email}</em>
        </div>
        <button className="icon-btn" onClick={onViewClient} aria-label="Open client profile">
          <ChevronRight />
        </button>
      </div>

      <div className="detail-stat-grid">
        <div>
          <span>When</span>
          <b>{prettyDate(appointment.date, { weekday: 'short', month: 'short', day: 'numeric' })}</b>
          <em>{timeLabel(appointment.start)} · {appointment.duration} min</em>
        </div>
        <div>
          <span>Where</span>
          <b>{appointment.room}</b>
          <em>{staff.find((item) => item.id === appointment.staffId)?.name}</em>
        </div>
        <div>
          <span>Price</span>
          <b>{currency(appointment.price)}</b>
          <em>{appointment.depositPaid ? 'Deposit paid' : 'No deposit'}</em>
        </div>
      </div>

      <div className="drawer-section">
        <div className="drawer-section-head">
          <h3>Service</h3>
          <span className="badge badge-outline">{appointment.source}</span>
        </div>
        <div className="drawer-service">
          <span className="drawer-service-icon"><Scissors /></span>
          <div>
            <b>{appointment.serviceName}</b>
            <span>{service?.description}</span>
          </div>
          <b>{currency(appointment.price)}</b>
        </div>
      </div>

      <div className="drawer-section">
        <div className="drawer-section-head">
          <h3>Notes for the team</h3>
          <button className="text-button" onClick={() => toast('Note editor opened.', 'info')}>
            Edit
          </button>
        </div>
        <p className="drawer-note">{appointment.notes || 'No notes yet. Add preferences, allergies or the plan for the visit.'}</p>
      </div>

      {client?.formula && (
        <div className="formula-card">
          <span>Colour formula</span>
          <p>{client.formula}</p>
          <em>Last updated by {member?.name ?? 'the team'}</em>
        </div>
      )}

      <div className="drawer-section">
        <div className="drawer-section-head">
          <h3>Client snapshot</h3>
          <button className="text-button" onClick={onViewClient}>
            Full profile <ChevronRight />
          </button>
        </div>
        <div className="client-snapshot">
          <div><span>Visits</span><b>{client?.visits ?? 0}</b></div>
          <div><span>Lifetime</span><b>{currency(client?.lifetimeSpend ?? 0)}</b></div>
          <div><span>Points</span><b>{client?.loyaltyPoints ?? 0}</b></div>
          <div><span>Last visit</span><b>{client ? prettyDate(client.lastVisit) : '—'}</b></div>
        </div>
      </div>

      <div className="drawer-contact-actions">
        <button className="btn btn-outline btn-sm" onClick={() => toast('SMS composer opened.', 'info')}>
          <MessageSquare /> Message
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => toast('Calling…', 'info')}>
          <Phone /> Call
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => toast('Rebook link sent.', 'info')}>
          <RefreshCw /> Rebook
        </button>
      </div>

      <div className="drawer-primary-actions">
        {appointment.status === 'confirmed' && (
          <button className="btn btn-primary btn-block" onClick={onCheckIn}>
            <UserCheck /> Check in
          </button>
        )}
        {appointment.status === 'checked-in' && (
          <button className="btn btn-primary btn-block" onClick={() => onStatus(appointment, 'in-service')}>
            <Scissors /> Start service
          </button>
        )}
        {appointment.status === 'in-service' && (
          <button className="btn btn-primary btn-block" onClick={() => onStatus(appointment, 'completed')}>
            <Check /> Finish & send to checkout
          </button>
        )}
        {appointment.status === 'completed' && (
          <button className="btn btn-primary btn-block" onClick={onClose}>
            <Check /> Completed
          </button>
        )}
        <div className="drawer-danger-row">
          <button className="btn btn-ghost btn-sm" onClick={() => onStatus(appointment, 'no-show')}>
            <X /> Mark no-show
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => onStatus(appointment, 'cancelled')}>
            Cancel appointment
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => onStatus(appointment, 'confirmed')}>
            <MoreHorizontal /> More
          </button>
        </div>
      </div>
    </>
  );
}
