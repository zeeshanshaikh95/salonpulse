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
import { currency, longDate, minutesFromTime, timeLabel, TODAY } from '../../lib';

export function DashboardPage() {
  const {
    appointments,
    staff,
    tasks,
    toggleTask,
    checkInAppointment,
    clients,
    products,
    campaigns,
  } = useSalon();
  const [newOpen, setNewOpen] = useState(false);

  const todays = useMemo(
    () => appointments.filter((appointment) => appointment.date === TODAY),
    [appointments],
  );
  const revenue = todays.reduce((sum, appointment) => sum + appointment.price, 0);
  const confirmed = todays.filter((appointment) => appointment.status === 'confirmed').length;
  const inChair = todays.filter((appointment) => appointment.status === 'in-service').length;
  const waiting = todays.filter((appointment) => appointment.status === 'checked-in').length;
  const completed = todays.filter((appointment) => appointment.status === 'completed').length;
  const utilization = Math.round(
    staff.filter((member) => member.clockedIn).reduce((sum, member) => sum + member.utilization, 0) /
      Math.max(1, staff.filter((member) => member.clockedIn).length),
  );
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upNext = [...todays]
    .filter((appointment) => {
      const end = minutesFromTime(appointment.start) + appointment.duration;
      return end >= Math.min(nowMinutes, 9 * 60) && appointment.status === 'confirmed';
    })
    .sort((a, b) => minutesFromTime(a.start) - minutesFromTime(b.start))
    .slice(0, 5);

  const mix = useMemo(() => {
    const categories: Record<string, number> = {};
    todays.forEach((appointment) => {
      const category =
        appointment.serviceName.includes('Cut') || appointment.serviceName.includes('Blow')
          ? 'Hair'
          : appointment.serviceName.includes('Gloss') || appointment.serviceName.includes('Balayage')
            ? 'Colour'
            : appointment.serviceName.includes('Skin') || appointment.serviceName.includes('LED')
              ? 'Skin'
              : appointment.serviceName.includes('Gel') || appointment.serviceName.includes('Pedicure')
                ? 'Nails'
                : 'Other';
      categories[category] = (categories[category] ?? 0) + appointment.price;
    });
    return [
      { label: 'Colour', value: 710, color: '#E8674A' },
      { label: 'Hair', value: 520, color: '#2F7D6D' },
      { label: 'Skin', value: 425, color: '#C29238' },
      { label: 'Nails', value: 75, color: '#327AA3' },
      { label: 'Other', value: categories.Other ?? 280, color: '#7C63B0' },
    ];
  }, [todays]);

  const openTasks = tasks.filter((task) => !task.done).length;
  const lowStock = products.filter((product) => product.stock <= product.reorderAt).length;
  const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'Active').length;

  return (
    <>
      <PageHeader
        eyebrow={longDate(TODAY)}
        title="Good morning, Jordan."
        description={`Here’s the pulse of SoHo right now. Three guests are waiting, the team is on the floor, and the day is ${utilization}% booked.`}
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

      <div className="pulse-strip">
        <div className="pulse-strip-left">
          <span className="live-ring" />
          <div>
            <b>Today is moving</b>
            <span>
              {waiting} checked in · {inChair} in service · {completed} finished · 3 waiting
            </span>
          </div>
        </div>
        <div className="pulse-strip-right">
          <span><Clock3 /> Next up</span>
          <b>{upNext[0] ? `${timeLabel(upNext[0].start)} · ${upNext[0].clientName}` : 'All clear'}</b>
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
          <div className="kpi-value">{currency(revenue)}</div>
          <div className="kpi-foot">
            <span className="trend up"><TrendingUp /> +12.4%</span>
            <span>vs. last Friday</span>
            <Sparkline values={[8, 10, 9, 14, 13, 18, 22, 24]} color="var(--coral)" fill />
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Appointments</span>
            <span className="kpi-icon teal"><CalendarPlus /></span>
          </div>
          <div className="kpi-value">{todays.length}</div>
          <div className="kpi-foot">
            <span className="trend up"><TrendingUp /> +3</span>
            <span>vs. last Friday</span>
            <Sparkline values={[10, 14, 12, 18, 16, 18, 15, 20]} color="var(--teal)" fill />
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
            <span>Target 85%</span>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Rebooked</span>
            <span className="kpi-icon gold"><WalletCards /></span>
          </div>
          <div className="kpi-value">68%</div>
          <div className="kpi-foot">
            <span className="trend up"><TrendingUp /> +6 pts</span>
            <span>this month</span>
            <Sparkline values={[12, 11, 14, 13, 16, 15, 18]} color="var(--gold)" fill />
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
            <div className="panel-actions">
              <span className="chart-legend"><i /> Sales</span>
              <div className="tabs small">
                <button className="active">Week</button>
                <button>Month</button>
              </div>
            </div>
          </div>
          <div className="revenue-summary">
            <div>
              <b>$29,170</b>
              <span>7-day total</span>
            </div>
            <div>
              <span className="trend up"><TrendingUp /> +18.2%</span>
              <span>vs. last week</span>
            </div>
            <div>
              <span>Average spend</span>
              <b>$167</b>
            </div>
            <div>
              <span>Clients seen</span>
              <b>242</b>
            </div>
          </div>
          <AreaChart
            data={[
              { label: 'Mon', value: 3120 },
              { label: 'Tue', value: 2860 },
              { label: 'Wed', value: 3740 },
              { label: 'Thu', value: 4210 },
              { label: 'Fri', value: 4980 },
              { label: 'Sat', value: 6420 },
              { label: 'Sun', value: 3840 },
            ]}
            height={188}
            color="var(--coral)"
          />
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
          <Donut segments={mix} center="$2.4k" sub="today" size={150} />
          <div className="mix-foot">
            <span><Scissors /> 15 services</span>
            <span><Boxes /> 4 retail</span>
            <span><WalletCards /> 8 member visits</span>
          </div>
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
                    {member?.name.split(' ')[0]}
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
            <span><Users /> 4 of 6 on floor</span>
            <span><Clock3 /> Avg. 5h 20m today</span>
          </div>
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
          <div className="insight-list">
            <div>
              <span><BellRing /></span>
              <p><b>26 reminders</b> sent for tomorrow’s appointments.</p>
              <em>2 min ago</em>
            </div>
            <div>
              <span><WalletCards /></span>
              <p><b>3 rebook links</b> were used, adding <b>$480</b> to next week.</p>
              <em>18 min ago</em>
            </div>
            <div>
              <span><Megaphone /></span>
              <p>"Glow Season" passed <b>$6k in sales</b>.</p>
              <em>1 hr ago</em>
            </div>
          </div>
          <Link to="/app/marketing" className="text-link">
            See all automation <ArrowUpRight />
          </Link>
        </section>
      </div>

      {newOpen && <NewAppointmentModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
