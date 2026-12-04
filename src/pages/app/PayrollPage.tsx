import { useMemo, useState } from 'react';
import {
  Banknote,
  CalendarDays,
  Check,
  Clock3,
  Download,
  FileSpreadsheet,
  Play,
  Settings,
  ShieldCheck,
  Users,
  WalletCards,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Avatar, Modal, PageHeader, Progress } from '../../components/ui';
import { currency } from '../../lib';

export function PayrollPage() {
  const { staff, toast } = useSalon();
  const [period, setPeriod] = useState('1–15 May');
  const [runOpen, setRunOpen] = useState(false);
  const [paid, setPaid] = useState(false);

  const rows = useMemo(
    () =>
      staff.map((member) => {
        const serviceSales = Math.round(member.utilization * member.commission * 4.6);
        const commission = Math.round(serviceSales * (member.commission / 100));
        const tips = Math.round(serviceSales * 0.12);
        const hours = member.hoursToday * 5;
        const hourly = 22;
        const basePay = Math.round(hours * hourly);
        const deductions = Math.round((basePay + commission + tips) * 0.18);
        return {
          ...member,
          serviceSales,
          commission,
          tips,
          hours,
          basePay,
          deductions,
          total: basePay + commission + tips - deductions,
        };
      }),
    [staff],
  );

  const totals = rows.reduce(
    (sum, row) => ({
      base: sum.base + row.basePay,
      commission: sum.commission + row.commission,
      tips: sum.tips + row.tips,
      deductions: sum.deductions + row.deductions,
      total: sum.total + row.total,
    }),
    { base: 0, commission: 0, tips: 0, deductions: 0, total: 0 },
  );

  return (
    <>
      <PageHeader
        eyebrow="Payroll"
        title="Fair pay, without the spreadsheet."
        description="See hours, tips and team earnings in one place. Review the numbers, then run pay when you are ready."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Payroll journal exported.')}>
              <Download /> Export journal
            </button>
            <button className="btn btn-primary" onClick={() => setRunOpen(true)}>
              <Play /> Run payroll
            </button>
          </>
        }
      />

      <div className="payroll-toolbar">
        <div className="payroll-period">
          <CalendarDays />
          <div>
            <span>Pay period</span>
            <select className="select" value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option>1–15 May</option>
              <option>16–31 May</option>
              <option>1–15 April</option>
            </select>
          </div>
        </div>
        <span className="badge badge-outline">Semi-monthly</span>
        <span className={`badge ${paid ? 'badge-teal' : 'badge-gold'}`}>{paid ? 'Paid on 16 May' : 'Draft — not submitted'}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => toast('Payroll settings opened.', 'info')}>
          <Settings /> Pay rules
        </button>
      </div>

      <div className="payroll-stats">
        <div><span>Gross pay</span><b>{currency(totals.total)}</b><em>{staff.length} team members</em></div>
        <div><span>Service sales</span><b>{currency(rows.reduce((sum, row) => sum + row.serviceSales, 0))}</b><em>Before tax</em></div>
        <div><span>Commission</span><b>{currency(totals.commission)}</b><em>Avg. 39%</em></div>
        <div><span>Tips</span><b>{currency(totals.tips)}</b><em>Distributed in full</em></div>
      </div>

      <div className="table-card">
        <div className="data-table-wrap">
          <table className="data-table payroll-table">
            <thead>
              <tr>
                <th>Team member</th>
                <th>Hours</th>
                <th>Base pay</th>
                <th>Service sales</th>
                <th>Commission</th>
                <th>Tips</th>
                <th>Deductions</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="table-person">
                      <Avatar name={row.name} color={row.color} size="sm" />
                      <span><b>{row.name}</b><em>{row.role} · {row.commission}%</em></span>
                    </div>
                  </td>
                  <td>{row.hours.toFixed(1)}</td>
                  <td>{currency(row.basePay)}</td>
                  <td>{currency(row.serviceSales)}</td>
                  <td className="pay-positive">+{currency(row.commission)}</td>
                  <td className="pay-positive">+{currency(row.tips)}</td>
                  <td className="pay-negative">−{currency(row.deductions)}</td>
                  <td className="table-money">{currency(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="payroll-total-row">
          <span>Total payroll · {period}</span>
          <div>
            <span>Gross {currency(totals.total + totals.deductions)}</span>
            <span>Deductions {currency(totals.deductions)}</span>
            <b>{currency(totals.total)}</b>
          </div>
        </div>
      </div>

      <div className="payroll-lower">
        <section className="panel timeclock-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Today · live</span>
              <h2>Time clock</h2>
            </div>
            <span className="badge badge-teal"><span className="status-dot" /> 4 clocked in</span>
          </div>
          <div className="timeclock-list">
            {staff.map((member) => (
              <div className="timeclock-row" key={member.id}>
                <Avatar name={member.name} color={member.color} size="sm" />
                <div>
                  <b>{member.name}</b>
                  <span>{member.clockedIn ? `Clocked in · ${member.hoursToday}h today` : 'Not clocked in'}</span>
                </div>
                <div className="timeclock-track">
                  <Progress value={member.clockedIn ? (member.hoursToday / 8) * 100 : 0} color={member.color} height={5} />
                  <em>{member.clockedIn ? `${Math.round((member.hoursToday / 8) * 100)}% of shift` : '—'}</em>
                </div>
                <span className={`badge ${member.clockedIn ? 'badge-teal' : 'badge-outline'}`}>{member.clockedIn ? 'On clock' : 'Off'}</span>
              </div>
            ))}
          </div>
          <div className="timeclock-foot">
            <Clock3 />
            <span>Overtime starts after 8 hours. Breaks are unpaid after 30 minutes.</span>
          </div>
        </section>

        <section className="panel pay-rules-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Pay rules</span>
              <h2>How pay is built</h2>
            </div>
            <WalletCards />
          </div>
          <div className="pay-rules">
            <div><span>Hourly base</span><b>$22.00</b><em>All team members</em></div>
            <div><span>Service commission</span><b>34–45%</b><em>By role and seniority</em></div>
            <div><span>Retail commission</span><b>10%</b><em>On personal retail sales</em></div>
            <div><span>Tips</span><b>100%</b><em>Passed through, never pooled</em></div>
          </div>
          <div className="pay-rules-note">
            <ShieldCheck />
            <span>Pay runs are reviewed by a human before submission. Nothing is paid automatically.</span>
          </div>
          <button className="btn btn-outline btn-sm btn-block" onClick={() => toast('Commission rules opened.', 'info')}>
            <FileSpreadsheet /> Manage commission rules
          </button>
        </section>
      </div>

      {runOpen && (
        <Modal
          title="Run payroll"
          description={`Review the ${period} draft before submitting.`}
          onClose={() => setRunOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setRunOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setPaid(true);
                  setRunOpen(false);
                  toast('Payroll submitted. Team members notified.');
                }}
              >
                <Banknote /> Submit payroll
              </button>
            </>
          }
        >
          <div className="payroll-review">
            <div className="payroll-review-total">
              <span>Net payroll</span>
              <b>{currency(totals.total)}</b>
              <em>{staff.length} team members · {period}</em>
            </div>
            <div className="payroll-review-rows">
              <div><span>Base pay</span><b>{currency(totals.base)}</b></div>
              <div><span>Commission</span><b>{currency(totals.commission)}</b></div>
              <div><span>Tips</span><b>{currency(totals.tips)}</b></div>
              <div><span>Deductions</span><b>−{currency(totals.deductions)}</b></div>
            </div>
            <div className="payroll-review-note">
              <Check />
              <span>All hours and commissions reconciled. Team members will receive a pay slip.</span>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
