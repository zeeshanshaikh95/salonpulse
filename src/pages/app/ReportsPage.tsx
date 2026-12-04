import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Download,
  Gauge,
  Printer,
  Repeat,
  Scissors,
  TrendingUp,
  Users,
  WalletCards,
} from 'lucide-react';
import { useSalon } from '../../store';
import {
  AreaChart,
  Donut,
  PageHeader,
  Progress,
  SectionTabs,
  Sparkline,
} from '../../components/ui';
import { compactCurrency, currency } from '../../lib';
import { reportStaff } from '../../data';

type Range = '7d' | '30d' | '90d' | 'year';

const ranges: { id: Range; label: string }[] = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: 'year', label: 'Year' },
];

const chartData: Record<Range, { label: string; value: number }[]> = {
  '7d': [
    { label: 'Mon', value: 3120 },
    { label: 'Tue', value: 2860 },
    { label: 'Wed', value: 3740 },
    { label: 'Thu', value: 4210 },
    { label: 'Fri', value: 4980 },
    { label: 'Sat', value: 6420 },
    { label: 'Sun', value: 3840 },
  ],
  '30d': [
    { label: 'W1', value: 18820 },
    { label: 'W2', value: 21460 },
    { label: 'W3', value: 20110 },
    { label: 'W4', value: 24320 },
  ],
  '90d': [
    { label: 'Apr', value: 74200 },
    { label: 'May', value: 81400 },
    { label: 'Jun', value: 88600 },
  ],
  year: [
    { label: 'Jan', value: 64200 },
    { label: 'Feb', value: 68800 },
    { label: 'Mar', value: 72400 },
    { label: 'Apr', value: 74200 },
    { label: 'May', value: 81400 },
    { label: 'Jun', value: 88600 },
    { label: 'Jul', value: 85800 },
    { label: 'Aug', value: 91200 },
    { label: 'Sep', value: 88400 },
    { label: 'Oct', value: 94600 },
    { label: 'Nov', value: 101200 },
    { label: 'Dec', value: 112800 },
  ],
};

export function ReportsPage() {
  const { appointments, clients, products, toast } = useSalon();
  const [range, setRange] = useState<Range>('7d');
  const [metric, setMetric] = useState<'Revenue' | 'Bookings'>('Revenue');

  const total = chartData[range].reduce((sum, point) => sum + point.value, 0);
  const lastPeriod = range === '7d' ? 24770 : range === '30d' ? 77240 : range === '90d' ? 221400 : 856200;
  const growth = ((total - lastPeriod) / lastPeriod) * 100;
  const avgTicket = range === '7d' ? 167 : range === '30d' ? 171 : range === '90d' ? 174 : 179;
  const guests = range === '7d' ? 242 : range === '30d' ? 988 : range === '90d' ? 2940 : 11820;

  return (
    <>
      <PageHeader
        eyebrow="Business health"
        title="How is the salon doing?"
        description="A simple look at money, clients and your team. No maths required — just the numbers that help you decide what to do next."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Report sent to the printer.', 'info')}>
              <Printer /> Print
            </button>
            <button className="btn btn-primary" onClick={() => toast('Report exported as PDF.')}>
              <Download /> Export report
            </button>
          </>
        }
      />

      <div className="report-toolbar">
        <SectionTabs tabs={ranges} active={range} onChange={setRange} />
        <div className="report-compare">
          <CalendarDays />
          <span>Compared with previous {range === '7d' ? 'week' : range === '30d' ? 'month' : range === '90d' ? 'quarter' : 'year'}</span>
        </div>
        <span className="report-updated">Updated 2 min ago</span>
      </div>

      <div className="report-kpis">
        <div className="report-kpi">
          <span>Money in</span>
          <b>{currency(total)}</b>
          <em className={growth >= 0 ? 'up' : 'down'}>
            {growth >= 0 ? <ArrowUpRight /> : <ArrowDownRight />} {Math.abs(growth).toFixed(1)}% vs previous
          </em>
          <Sparkline values={[12, 16, 14, 20, 19, 24, 26]} color="var(--coral)" fill />
        </div>
        <div className="report-kpi">
          <span>Clients seen</span>
          <b>{guests.toLocaleString()}</b>
          <em className="up"><ArrowUpRight /> 8.4%</em>
          <Sparkline values={[10, 12, 13, 15, 14, 18, 20]} color="var(--teal)" fill />
        </div>
        <div className="report-kpi">
          <span>Average spend</span>
          <b>{currency(avgTicket)}</b>
          <em className="up"><ArrowUpRight /> 5.2%</em>
          <Sparkline values={[10, 11, 12, 11, 14, 15, 16]} color="var(--gold)" fill />
        </div>
        <div className="report-kpi">
          <span>Clients who rebooked</span>
          <b>68%</b>
          <em className="up"><ArrowUpRight /> 6 pts</em>
          <Sparkline values={[12, 11, 14, 13, 16, 15, 18]} color="var(--plum)" fill />
        </div>
      </div>

      <div className="reports-grid">
        <section className="panel report-main-chart">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Performance</span>
              <h2>{metric === 'Revenue' ? 'Money over time' : 'Bookings over time'}</h2>
            </div>
            <div className="panel-actions">
              <div className="tabs small">
                <button className={metric === 'Revenue' ? 'active' : ''} onClick={() => setMetric('Revenue')}>Revenue</button>
                <button className={metric === 'Bookings' ? 'active' : ''} onClick={() => setMetric('Bookings')}>Bookings</button>
              </div>
            </div>
          </div>
          <div className="report-chart-summary">
            <b>{metric === 'Revenue' ? currency(total) : Math.round(guests * 0.92)}</b>
            <span className="trend up"><TrendingUp /> {growth.toFixed(1)}%</span>
            <span>vs previous period</span>
          </div>
          <AreaChart
            data={metric === 'Revenue' ? chartData[range] : chartData[range].map((point) => ({ ...point, value: Math.round(point.value / 165) }))}
            height={250}
            color={metric === 'Revenue' ? 'var(--coral)' : 'var(--teal)'}
          />
        </section>

        <section className="panel report-mix">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Sales mix</span>
              <h2>Where the money came from</h2>
            </div>
          </div>
          <Donut
            segments={[
              { label: 'Colour', value: 34, color: '#E8674A' },
              { label: 'Hair', value: 28, color: '#2F7D6D' },
              { label: 'Skin', value: 18, color: '#C29238' },
              { label: 'Nails', value: 12, color: '#327AA3' },
              { label: 'Retail', value: 8, color: '#7C63B0' },
            ]}
            center="100%"
            sub="of revenue"
            size={150}
          />
          <div className="mix-insight">
            <Scissors />
            <span><b>Colour is up 6 points.</b> Balayage now carries 19% of revenue on its own.</span>
          </div>
        </section>

        <section className="panel staff-report">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Team</span>
              <h2>How each team member did</h2>
            </div>
            <button className="panel-link" onClick={() => toast('Staff report exported.', 'info')}>
              <Download /> Export
            </button>
          </div>
          <div className="staff-report-head">
            <span>Team member</span>
            <span>Revenue</span>
            <span>Guests</span>
            <span>Rebook</span>
            <span>Rating</span>
          </div>
          {reportStaff.map((member, index) => (
            <div className="staff-report-row" key={member.name}>
              <div className="staff-report-name">
                <span className="staff-rank">{index + 1}</span>
                <span className="staff-dot" style={{ background: member.color }} />
                <b>{member.name}</b>
              </div>
              <b>{currency(member.revenue)}</b>
              <span>{member.guests}</span>
              <span>{member.rebook}%</span>
              <span className="rating-pill">{member.rating}</span>
            </div>
          ))}
        </section>

        <section className="panel retention-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Coming back</span>
              <h2>Do clients return?</h2>
            </div>
            <Repeat />
          </div>
          <div className="retention-big">
            <div>
              <b>68%</b>
              <span>rebook before leaving</span>
            </div>
            <div>
              <b>82%</b>
              <span>return within 12 weeks</span>
            </div>
          </div>
          <div className="cohort-heatmap">
            <div className="cohort-head">
              <span />
              {['W1', 'W2', 'W4', 'W8', 'W12', 'W16'].map((label) => <span key={label}>{label}</span>)}
            </div>
            {[
              ['Jan', 100, 74, 62, 48, 40, 34],
              ['Feb', 100, 78, 66, 52, 44, 0],
              ['Mar', 100, 81, 69, 56, 0, 0],
              ['Apr', 100, 76, 64, 0, 0, 0],
              ['May', 100, 83, 0, 0, 0, 0],
            ].map(([month, ...values]) => (
              <div className="cohort-row" key={month as string}>
                <span>{month}</span>
                {values.map((value, index) => (
                  <span
                    key={index}
                    className={Number(value) ? '' : 'empty'}
                    style={Number(value) ? { background: `rgba(47, 125, 109, ${0.08 + (Number(value) / 100) * 0.7})`, color: Number(value) > 55 ? 'white' : 'var(--ink)' } : undefined}
                  >
                    {Number(value) ? `${value}%` : '—'}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="retention-note">Clients who rebook in the chair return 2.4× more often. Ask before they reach the desk.</p>
        </section>

        <section className="panel location-report">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Locations</span>
              <h2>How each location is doing</h2>
            </div>
            <Gauge />
          </div>
          {[
            ['SoHo', 29170, 242, 86, 68, '#E8674A'],
            ['Brooklyn', 21480, 196, 78, 61, '#2F7D6D'],
            ['Miami', 18240, 174, 71, 57, '#7C63B0'],
          ].map(([name, revenue, guestsCount, utilisation, rebook, color]) => (
            <div className="location-report-row" key={name as string}>
              <span className="location-swatch" style={{ background: color as string }} />
              <b>{name}</b>
              <span>{currency(Number(revenue))}</span>
              <span>{guestsCount} guests</span>
              <div><Progress value={Number(utilisation)} color={color as string} height={4} /><em>{utilisation}% booked</em></div>
              <span>{rebook}% rebook</span>
            </div>
          ))}
          <div className="location-foot">
            <Users />
            <span>SoHo leads on utilisation. Miami has room to grow its Saturday.</span>
          </div>
        </section>

        <section className="panel observations-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">What we noticed</span>
              <h2>Three useful things</h2>
            </div>
            <WalletCards />
          </div>
          <div className="observation-list">
            <div>
              <span className="observation-num">01</span>
              <p><b>Saturday is at capacity.</b> You turned away 14 requests last month. A Sunday colour clinic could add about {compactCurrency(3900)}.</p>
            </div>
            <div>
              <span className="observation-num">02</span>
              <p><b>Retail is your quiet lever.</b> Two more product recommendations per guest would add {compactCurrency(2600)} a month.</p>
            </div>
            <div>
              <span className="observation-num">03</span>
              <p><b>Lapsed clients respond.</b> 22% of the “we miss you” audience rebooked. Send it at six weeks, not twelve.</p>
            </div>
          </div>
          <span className="observation-note">Observations use your own data. No AI, no predictions.</span>
        </section>
      </div>
    </>
  );
}
