import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  Boxes,
  CalendarPlus,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Gauge,
  Megaphone,
  Plus,
  Scissors,
  TrendingUp,
  Users,
  WalletCards,
  Zap,
} from 'lucide-react';
import { useSalon } from '../../store';
import { useAuth } from '../../auth/AuthProvider';
import {
  Avatar,
  AreaChart,
  Donut,
  PageHeader,
  Progress,
  Sparkline,
  StatusBadge,
} from '../../components/ui';
import { NewAppointmentModal } from '../../components/NewAppointmentModal';
import {
  addDays,
  currency,
  dateKey,
  longDate,
  minutesFromTime,
  timeLabel,
  TODAY,
  weekdayShort,
} from '../../lib';
import type { Appointment } from '../../types';

const MIX_COLORS = ['#E8674A', '#2F7D6D', '#C29238', '#327AA3', '#7C63B0', '#D06E9A'];

export function DashboardPage() {
  const auth = useAuth();
  const {
    appointments,
    staff,
    tasks,
    toggleTask,
    checkInAppointment,
    clients,
    products,
    campaigns,
    automations,
    services,
    transactions,
    queue,
    notifications,
  } = useSalon();
  const [newOpen, setNewOpen] = useState(false);

  const todayAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date === TODAY),
    [appointments],
  );

  const todayRevenue = todayAppointments
    .filter((appointment) => appointment.status !== 'cancelled' && appointment.status !== 'no-show')
    .reduce((sum, appointment) => sum + appointment.price, 0);
  const confirmed = todayAppointments.filter((appointment) => appointment.status === 'confirmed').length;
  const inChair = todayAppointments.filter((appointment) => appointment.status === 'in-service').length;
  const checkedIn = todayAppointments.filter((appointment) => appointment.status === 'checked-in').length;
  const completed = todayAppointments.filter((appointment) => appointment.status === 'completed').length;
  const onFloor = staff.filter((member) => member.clockedIn).length;
  const utilization = onFloor
    ? Math.round(
        staff.filter((member) => member.clockedIn).reduce((sum, member) => sum + member.utilization, 0) /
          onFloor,
      )
    : 0;

  const futureAppointments = appointments.filter(
    (appointment) => appointment.date >= TODAY && appointment.status === 'confirmed',
  );
  const rebookedClients = new Set(futureAppointments.map((appointment) => appointment.clientId));
  const rebookRate = clients.length
    ? Math.round((rebookedClients.size / clients.length) * 100)
    : 0;

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upNext = [...todayAppointments]
    .filter(
      (appointment) =>
        appointment.status === 'confirmed' || appointment.status === 'checked-in',
    )
    .sort((a, b) => minutesFromTime(a.start) - minutesFromTime(b.start))
    .slice(0, 5);

  const lastSevenDays = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => dateKey(addDays(new Date(), index - 6)));
    return days.map((date) => {
      const dayAppointments = appointments.filter(
        (appointment) =>
          appointment.date === date &&
          appointment.status !== 'cancelled' &&
          appointment.status !== 'no-show',
      );
      return {
        date,
        label: weekdayShort(date),
        value: dayAppointments.reduce((sum, appointment) => sum + appointment.price, 0),
        count: dayAppointments.length,
      };
    });
  }, [appointments]);

  const weekRevenue = lastSevenDays.reduce((sum, day) => sum + day.value, 0);
  const weekClients = new Set(
    appointments
      .filter((appointment) => appointment.date >= dateKey(addDays(new Date(), -6)))
      .map((appointment) => appointment.clientId),
  ).size;
  const weekAppointments = appointments.filter(
    (appointment) => appointment.date >= dateKey(addDays(new Date(), -6)),
  ).length;
  const averageSpend = weekAppointments ? Math.round(weekRevenue / weekAppointments) : 0;
  const previousWeekRevenue = appointments
    .filter((appointment) => {
      const date = appointment.date;
      return (
        date >= dateKey(addDays(new Date(), -13)) &&
        date < dateKey(addDays(new Date(), -6))
      );
    })
    .reduce((sum, appointment) => sum + appointment.price, 0);
  const weekGrowth =
    previousWeekRevenue > 0
      ? ((weekRevenue - previousWeekRevenue) / previousWeekRevenue) * 100
      : null;

  const mix = useMemo(() => {
    const totals = new Map<string, number>();
    todayAppointments
      .filter((appointment) => appointment.status !== 'cancelled' && appointment.status !== 'no-show')
      .forEach((appointment) => {
        const service = services.find((item) => item.id === appointment.serviceId);
        const label = service?.category ?? 'Other';
        totals.set(label, (totals.get(label) ?? 0) + appointment.price);
      });
    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], index) => ({
        label,
        value,
        color: MIX_COLORS[index % MIX_COLORS.length],
      }));
  }, [todayAppointments, services]);

  const mixTotal = mix.reduce((sum, item) => sum + item.value, 0);
  const activeMembers = new Set(
    todayAppointments
      .map((appointment) => clients.find((client) => client.id === appointment.clientId))
      .filter((client) => client?.memberPlanId)
      .map((client) => client?.id),
  ).size;
  const openTasks = tasks.filter((task) => !task.done).length;
  const lowStock = products.filter((product) => product.stock <= product.reorderAt).length;
  const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'Active').length;
  const activeAutomations = automations.filter((automation) => automation.active).length;
  const queueWaiting = queue.filter((entry) => entry.status === 'Waiting').length;

  const firstName = (auth.user?.name ?? 'there').split(' ')[0];
  const salonName = auth.user?.salonName ?? 'your salon';
  const showSetup = services.length === 0 || staff.length === 0 || clients.length === 0;
  const dataEmpty =
    todayAppointments.length === 0 &&
    clients.length === 0 &&
    services.length === 0 &&
    staff.length === 0;

  return (
    <>
      <PageHeader
        eyebrow={longDate(TODAY)}
        title={`Good morning, ${firstName}.`}
        description={
          dataEmpty
            ? `Welcome to ${salonName}. Add your services and team, then your day will appear here.`
            : `${salonName} has ${todayAppointments.length} appointment${todayAppointments.length === 1 ? '' : 's'} today, ${inChair} in the chair, and ${queueWaiting} waiting.`
        }
        actions={
          <>
            <Link className="btn btn-outline" to="/app/reports">
              <Gauge /> Day summary
            </Link>
            <button className="btn btn-primary" onClick={() => setNewOpen(true)}>
              <CalendarPlus /> Book someone
            </button>
          </>
        }
      />

      {showSetup && (
        <section className="setup-card">
          <div className="setup-copy">
            <span className="badge badge-lime">Set up</span>
            <h2>Let’s get {salonName} ready.</h2>
            <p>
              Nothing here is pre-filled. Add your real services, team and opening details — then
              your dashboard and booking page will fill up naturally.
            </p>
          </div>
          <div className="setup-steps">
            <Link to="/app/services" className={services.length ? 'done' : ''}>
              <span>{services.length ? <Check /> : '1'}</span>
              <b>Add your services</b>
              <em>{services.length ? `${services.length} added` : 'Names, prices, timings'}</em>
            </Link>
            <Link to="/app/team" className={staff.length ? 'done' : ''}>
              <span>{staff.length ? <Check /> : '2'}</span>
              <b>Add your team</b>
              <em>{staff.length ? `${staff.length} added` : 'Who works with you'}</em>
            </Link>
            <Link to="/app/settings" className="done">
              <span><Check /></span>
              <b>Set your details</b>
              <em>Hours, address, policies</em>
            </Link>
            <Link to="/book">
              <span>4</span>
              <b>Share your booking page</b>
              <em>Let clients book online</em>
            </Link>
          </div>
        </section>
      )}

      <div className="pulse-strip">
        <div className="pulse-strip-left">
          <span className="live-ring" />
          <div>
            <b>{dataEmpty ? 'A quiet start' : 'Today is moving'}</b>
            <span>
              {checkedIn} checked in · {inChair} in service · {completed} finished · {queueWaiting}{' '}
              waiting
            </span>
          </div>
        </div>
        <div className="pulse-strip-right">
          <span><Clock3 /> Next up</span>
          <b>{upNext[0] ? `${timeLabel(upNext[0].start)} · ${upNext[0].clientName}` : 'Nothing booked'}</b>
          <Link to="/app/front-desk">
            Front desk <ArrowRight />
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Sales today</span>
            <span className="kpi-icon coral"><CircleDollarSign /></span>
          </div>
          <div className="kpi-value">{currency(todayRevenue)}</div>
          <div className="kpi-foot">
            <span>From {todayAppointments.length} appointment{todayAppointments.length === 1 ? '' : 's'}</span>
            <Sparkline values={lastSevenDays.map((day) => day.value)} color="var(--coral)" fill />
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Appointments</span>
            <span className="kpi-icon teal"><CalendarPlus /></span>
          </div>
          <div className="kpi-value">{todayAppointments.length}</div>
          <div className="kpi-foot">
            <span>{confirmed} confirmed · {completed} completed</span>
            <Sparkline values={lastSevenDays.map((day) => day.count)} color="var(--teal)" fill />
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Chairs booked</span>
            <span className="kpi-icon plum"><Gauge /></span>
          </div>
          <div className="kpi-value">{utilization}%</div>
          <div className="kpi-foot kpi-progress">
            <Progress value={utilization} color="var(--plum)" />
            <span>{onFloor ? `${onFloor} team member${onFloor === 1 ? '' : 's'} on the floor` : 'Add your team to start'}</span>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Rebooked</span>
            <span className="kpi-icon gold"><WalletCards /></span>
          </div>
          <div className="kpi-value">{rebookRate}%</div>
          <div className="kpi-foot">
            <span>{rebookedClients.size} of {clients.length} clients have a future booking</span>
            <Sparkline values={[rebookRate, rebookRate, rebookRate, rebookRate, rebookRate, rebookRate, rebookRate]} color="var(--gold)" fill />
          </div>
        </article>
      </div>

      <div className="dashboard-grid">
        <section className="panel revenue-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Sales</span>
              <h2>This week’s money</h2>
            </div>
            <span className="chart-legend"><i /> Sales</span>
          </div>
          <div className="revenue-summary">
            <div>
              <b>{currency(weekRevenue)}</b>
              <span>7-day total</span>
            </div>
            <div>
              {weekGrowth !== null ? (
                <span className={`trend ${weekGrowth >= 0 ? 'up' : 'down'}`}>
                  <TrendingUp /> {weekGrowth >= 0 ? '+' : ''}{weekGrowth.toFixed(1)}%
                </span>
              ) : (
                <span className="muted">No previous week yet</span>
              )}
              <span>vs. previous week</span>
            </div>
            <div>
              <span>Average spend</span>
              <b>{currency(averageSpend)}</b>
            </div>
            <div>
              <span>Clients seen</span>
              <b>{weekClients}</b>
            </div>
          </div>
          {weekRevenue > 0 ? (
            <AreaChart data={lastSevenDays} height={188} color="var(--coral)" />
          ) : (
            <div className="chart-empty">
              <CircleDollarSign />
              <b>No sales recorded yet</b>
              <span>Sales will appear here as soon as you take a payment.</span>
            </div>
          )}
        </section>

        <section className="panel mix-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Sales breakdown</span>
              <h2>What you sold</h2>
            </div>
            <Link className="panel-link" to="/app/reports">
              Details <ChevronRight />
            </Link>
          </div>
          {mixTotal > 0 ? (
            <>
              <Donut segments={mix} center={currency(mixTotal)} sub="today" size={150} />
              <div className="mix-foot">
                <span><Scissors /> {services.length} services</span>
                <span><Boxes /> {products.length} retail</span>
                <span><WalletCards /> {activeMembers} member visits</span>
              </div>
            </>
          ) : (
            <div className="chart-empty">
              <Scissors />
              <b>Nothing sold today yet</b>
              <span>Your service mix appears after the first sale.</span>
            </div>
          )}
        </section>

        <section className="panel schedule-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Up next</span>
              <h2>Today’s appointments</h2>
            </div>
            <Link className="panel-link" to="/app/calendar">
              Full calendar <ChevronRight />
            </Link>
          </div>
          {upNext.length > 0 ? (
            <div className="schedule-list">
              {upNext.map((appointment) => {
                const client = clients.find((item) => item.id === appointment.clientId);
                const member = staff.find((item) => item.id === appointment.staffId);
                return (
                  <div className="schedule-row" key={appointment.id}>
                    <div className="schedule-time">
                      <b>{timeLabel(appointment.start)}</b>
                      <span>{appointment.duration} min</span>
                    </div>
                    <Avatar name={appointment.clientName} color={client?.color} size="sm" />
                    <div className="schedule-main">
                      <b>{appointment.clientName}</b>
                      <span>{appointment.serviceName}</span>
                    </div>
                    <div className="schedule-staff">
                      <span className="staff-dot" style={{ background: member?.color }} />
                      {member?.name.split(' ')[0] ?? 'Team'}
                    </div>
                    <StatusBadge status={appointment.status} />
                    <button
                      className="icon-btn sm"
                      onClick={() => checkInAppointment(appointment.id)}
                      aria-label={`Check in ${appointment.clientName}`}
                      title="Check in"
                    >
                      <Check />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="chart-empty compact">
              <CalendarPlus />
              <b>No appointments today</b>
              <button className="btn btn-sm btn-outline" onClick={() => setNewOpen(true)}>
                <Plus /> Book someone
              </button>
            </div>
          )}
        </section>

        <section className="panel team-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Who’s working</span>
              <h2>Your team today</h2>
            </div>
            <Link className="panel-link" to="/app/team">
              Schedule <ChevronRight />
            </Link>
          </div>
          {staff.length > 0 ? (
            <>
              <div className="team-pulse-list">
                {staff.slice(0, 4).map((member) => (
                  <div className="team-pulse-row" key={member.id}>
                    <Avatar name={member.name} color={member.color} />
                    <div className="team-pulse-main">
                      <b>{member.name}</b>
                      <span>{member.role}</span>
                    </div>
                    <div className="team-pulse-bar">
                      <Progress value={member.utilization} color={member.color} height={5} />
                      <span>{member.utilization}%</span>
                    </div>
                    <span className={`member-status ${member.status}`}>
                      <i /> {member.status === 'on-floor' ? 'On floor' : member.status === 'break' ? 'Break' : 'Off'}
                    </span>
                  </div>
                ))}
              </div>
              <div className="team-pulse-foot">
                <span><Users /> {onFloor} of {staff.length} on the floor</span>
                <span><Clock3 /> Avg. {Math.round(staff.reduce((sum, member) => sum + member.hoursToday, 0) / Math.max(1, staff.length) * 10) / 10}h today</span>
              </div>
            </>
          ) : (
            <div className="chart-empty compact">
              <Users />
              <b>No team members yet</b>
              <Link className="btn btn-sm btn-outline" to="/app/team">
                Add your team
              </Link>
            </div>
          )}
        </section>

        <section className="panel tasks-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">{openTasks} open</span>
              <h2>Things to do</h2>
            </div>
            <button className="panel-link" onClick={() => setNewOpen(true)}>
              <Plus /> Add
            </button>
          </div>
          {tasks.length > 0 ? (
            <div className="task-list">
              {tasks.map((task) => (
                <label className={`task-row${task.done ? ' done' : ''}`} key={task.id}>
                  <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
                  <span className="task-check"><Check /></span>
                  <span className="task-copy">
                    <b>{task.title}</b>
                    <em>{task.detail}</em>
                  </span>
                  <span className={`task-priority ${task.priority}`} />
                </label>
              ))}
            </div>
          ) : (
            <div className="chart-empty compact">
              <Check />
              <b>Nothing on the list</b>
              <span>Tasks you add will appear here.</span>
            </div>
          )}
        </section>

        <section className="panel quick-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Quick actions</span>
              <h2>What next?</h2>
            </div>
          </div>
          <div className="quick-grid">
            <Link to="/app/pos" className="quick-card">
              <span className="quick-icon coral"><CreditCard /></span>
              <b>Checkout</b>
              <em>Take a payment</em>
            </Link>
            <Link to="/app/clients?new=1" className="quick-card">
              <span className="quick-icon teal"><Users /></span>
              <b>New client</b>
              <em>Add a record</em>
            </Link>
            <Link to="/app/marketing?new=1" className="quick-card">
              <span className="quick-icon plum"><Megaphone /></span>
              <b>Campaign</b>
              <em>Send some love</em>
            </Link>
            <Link to="/app/inventory" className="quick-card">
              <span className="quick-icon gold"><Boxes /></span>
              <b>Stock</b>
              <em>{lowStock} need attention</em>
            </Link>
          </div>
        </section>

        <section className="panel insight-panel">
          <div className="insight-top">
            <span className="badge badge-lime"><Zap /> Automation</span>
            <span>{activeCampaigns} active campaigns</span>
          </div>
          <h2>While you were on the floor…</h2>
          {notifications.length > 0 ? (
            <div className="insight-list">
              {notifications.slice(0, 3).map((notification) => (
                <div key={notification.id}>
                  <span><BellRing /></span>
                  <p><b>{notification.title}</b> {notification.detail}</p>
                  <em>{notification.time}</em>
                </div>
              ))}
            </div>
          ) : (
            <div className="insight-empty">
              <Zap />
              <p>
                {activeAutomations
                  ? `${activeAutomations} automation${activeAutomations === 1 ? '' : 's'} ready. Activity will appear here.`
                  : 'No automations yet. Set gentle reminders and rebook nudges in Messages & offers.'}
              </p>
            </div>
          )}
          <Link to="/app/marketing" className="text-link">
            Manage automation <ArrowUpRight />
          </Link>
        </section>
      </div>

      {newOpen && <NewAppointmentModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
