import { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  Download,
  Ellipsis,
  Plus,
  Star,
  TrendingUp,
  UserPlus,
  Users,
  WalletCards,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Avatar, Drawer, Modal, PageHeader, Progress, StatusBadge } from '../../components/ui';
import { currency } from '../../lib';
import type { Staff } from '../../types';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const rota: Record<string, string[]> = {
  maya: ['9–5', '9–5', 'Off', '9–6', '9–6', '8–4', 'Off'],
  luca: ['10–7', '10–7', '10–7', 'Off', '10–7', '9–5', 'Off'],
  sasha: ['Off', '9–6', '9–6', '9–6', '10–7', '9–4', '10–4'],
  ines: ['9–4', 'Off', '9–5', '9–5', '9–5', '10–4', 'Off'],
  nia: ['10–6', '10–6', 'Off', '10–7', '10–7', '9–5', '10–3'],
  elliot: ['Off', '11–7', '11–7', '11–8', '11–8', '10–6', 'Off'],
};

export function TeamPage() {
  const { staff, addStaff, toggleClock, toast } = useSalon();
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<Staff | null>(null);
  const [published, setPublished] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Stylist');
  const [newCommission, setNewCommission] = useState('35');

  const onFloor = staff.filter((member) => member.clockedIn).length;
  const hours = staff.reduce((sum, member) => sum + member.hoursToday, 0);
  const commission = staff.reduce((sum, member) => sum + (member.utilization * member.commission * 1.6), 0);
  const averageRating =
    staff.reduce((sum, member) => sum + member.rating, 0) / Math.max(1, staff.filter((member) => member.rating).length);

  return (
    <>
      <PageHeader
        eyebrow="Your team"
        title="The team behind the atmosphere."
        description="See who is working, when they are in, and what they have earned. No spreadsheet needed."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Schedule exported to your calendar.')}>
              <Download /> Export schedule
            </button>
            <button className="btn btn-outline" onClick={() => setAddOpen(true)}>
              <UserPlus /> Add team member
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setPublished(true);
                toast('Next week’s schedule published to the team.');
              }}
            >
              <Check /> {published ? 'Schedule published' : 'Publish schedule'}
            </button>
          </>
        }
      />

      <div className="team-stats">
        <div><span>On the floor</span><b>{onFloor} / {staff.length}</b><em>2 on break or off</em></div>
        <div><span>Hours today</span><b>{hours.toFixed(1)}</b><em>Across the team</em></div>
        <div><span>Team commission</span><b>{currency(Math.round(commission))}</b><em>This pay period</em></div>
        <div><span>Guest rating</span><b>{averageRating.toFixed(1)}</b><em><Star size={12} fill="currentColor" /> 1,240 reviews</em></div>
      </div>

      <div className="team-grid">
        {staff.map((member) => (
          <article className="staff-card" key={member.id}>
            <div className="staff-card-top">
              <Avatar name={member.name} color={member.color} size="lg" />
              <span className={`member-status ${member.status}`}>
                <i />
                {member.status === 'on-floor' ? 'On floor' : member.status === 'break' ? 'On break' : 'Off'}
              </span>
              <button className="icon-btn sm" onClick={() => setSelected(member)} aria-label="View team member">
                <Ellipsis />
              </button>
            </div>
            <h3>{member.name}</h3>
            <span className="staff-role">{member.role}</span>
            <div className="staff-rating">
              <Star size={12} fill="currentColor" /> {member.rating || 'New'} {member.rating > 0 && <em>· 1,240 reviews</em>}
            </div>
            <div className="staff-util">
              <div>
                <span>Day filled</span>
                <b>{member.utilization}%</b>
              </div>
              <Progress value={member.utilization} color={member.color} height={5} />
            </div>
            <div className="staff-meta">
              <span><Clock3 /> {member.hoursToday}h today</span>
              <span><WalletCards /> {member.commission}% commission</span>
            </div>
            <div className="staff-actions">
              <button className="btn btn-sm btn-outline" onClick={() => toggleClock(member.id)}>
                {member.clockedIn ? <Coffee /> : <Clock3 />}
                {member.clockedIn ? 'Clock out' : 'Clock in'}
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => setSelected(member)}>
                View <ChevronRight />
              </button>
            </div>
          </article>
        ))}
        <button className="staff-add-card" onClick={() => setAddOpen(true)}>
          <span><Plus /></span>
          <b>Add a team member</b>
          <em>Invite someone to the floor.</em>
        </button>
      </div>

      <section className="panel rota-panel">
        <div className="panel-head">
          <div>
            <span className="panel-kicker">Week of 12 May</span>
            <h2>Work schedule</h2>
          </div>
          <div className="panel-actions">
            <span className={`badge ${published ? 'badge-teal' : 'badge-coral'}`}>
              {published ? 'Published' : 'Draft — 2 shifts uncovered'}
            </span>
            <button className="btn btn-outline btn-sm" onClick={() => toast('Shift editor opened.', 'info')}>
              <CalendarDays /> Edit shifts
            </button>
          </div>
        </div>
        <div className="rota-scroll">
          <table className="rota-table">
            <thead>
              <tr>
                <th>Team member</th>
                {weekDays.map((day) => <th key={day} className={day === 'Fri' ? 'today' : ''}>{day}</th>)}
                <th>Hours</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div className="table-person">
                      <Avatar name={member.name} color={member.color} size="sm" />
                      <span><b>{member.name}</b><em>{member.role}</em></span>
                    </div>
                  </td>
                  {(rota[member.id] ?? ['Off', 'Off', 'Off', 'Off', 'Off', 'Off', 'Off']).map((shift, index) => (
                    <td key={index} className={dayClass(shift)}>
                      {shift}
                    </td>
                  ))}
                  <td className="rota-hours">{member.hoursToday.toFixed(1)} / 38</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rota-foot">
          <span><TrendingUp /> Friday is fully covered.</span>
          <span className="rota-warning">2 shifts on Friday still need cover.</span>
          <button className="btn btn-ghost btn-sm" onClick={() => toast('Open shift posted to the team.', 'info')}>
            <Plus /> Post open shift
          </button>
        </div>
      </section>

      <div className="team-lower">
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">This month</span>
              <h2>Team earnings</h2>
            </div>
            <span className="badge badge-outline">Paid on the 1st</span>
          </div>
          <div className="leader-list">
            {[...staff].sort((a, b) => b.utilization - a.utilization).map((member, index) => (
              <div className="leader-row" key={member.id}>
                <span className="leader-rank">{index + 1}</span>
                <Avatar name={member.name} color={member.color} size="sm" />
                <div>
                  <b>{member.name}</b>
                  <span>{Math.round(member.utilization * 1.8)} services this month</span>
                </div>
                <Progress value={member.utilization} color={member.color} height={4} />
                <b>{currency(Math.round(member.utilization * member.commission * 2.4))}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="panel team-note-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Team room</span>
              <h2>Notes & nudges</h2>
            </div>
            <Users />
          </div>
          <div className="team-notes">
            <div>
              <span className="team-note-icon coral">MC</span>
              <p><b>Maya</b> is on the floor until 5. She has a bridal consultation at 4:30 — keep the last 15 minutes clear.</p>
            </div>
            <div>
              <span className="team-note-icon teal">LM</span>
              <p><b>Luca</b> requested Friday off. The schedule has been adjusted; cover is still needed for his 4pm gloss.</p>
            </div>
            <div>
              <span className="team-note-icon gold">IL</span>
              <p><b>Ines</b> completed her LED certification. New facial protocol is in the service menu.</p>
            </div>
          </div>
          <button className="btn btn-outline btn-block btn-sm" onClick={() => toast('Team note composer opened.', 'info')}>
            <Plus /> Post a note
          </button>
        </section>
      </div>

      {addOpen && (
        <Modal
          title="Add a team member"
          description="They’ll get an invite to set up their profile and availability."
          onClose={() => setAddOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setAddOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                disabled={!newName.trim()}
                onClick={() => {
                  addStaff({
                    name: newName.trim(),
                    role: newRole,
                    commission: Number(newCommission) || 35,
                  });
                  setAddOpen(false);
                  setNewName('');
                  toast('Invite sent. New team member added.');
                }}
              >
                <UserPlus /> Send invite
              </button>
            </>
          }
        >
          <div className="appointment-form">
            <div className="field">
              <label htmlFor="team-name">Full name</label>
              <input id="team-name" className="input" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Alex Rivera" />
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="team-role">Role</label>
                <select id="team-role" className="select" value={newRole} onChange={(event) => setNewRole(event.target.value)}>
                  <option>Stylist</option>
                  <option>Senior Stylist</option>
                  <option>Colourist</option>
                  <option>Skin Therapist</option>
                  <option>Nail Artist</option>
                  <option>Barber</option>
                  <option>Front of house</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="team-email">Email</label>
                <input id="team-email" className="input" type="email" placeholder="alex@salon.com" />
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="team-commission">Commission %</label>
                <input id="team-commission" className="input" value={newCommission} onChange={(event) => setNewCommission(event.target.value.replace(/\D/g, ''))} inputMode="numeric" />
              </div>
              <div className="field">
                <label htmlFor="team-start">Start date</label>
                <input id="team-start" className="input" type="date" />
              </div>
            </div>
            <div className="form-hint">
              <Check size={13} /> Team members can see their schedule, commissions and client notes.
            </div>
          </div>
        </Modal>
      )}

      {selected && (
        <Drawer
          title={<span className="drawer-title-person"><Avatar name={selected.name} color={selected.color} size="lg" /><span><b>{selected.name}</b><em>{selected.role}</em></span></span>}
          subtitle={<StatusBadge status={selected.status} />}
          onClose={() => setSelected(null)}
        >
          <div className="client-stat-row">
            <div><span>Day filled</span><b>{selected.utilization}%</b></div>
            <div><span>Hours today</span><b>{selected.hoursToday}</b></div>
            <div><span>Commission rate</span><b>{selected.commission}%</b></div>
            <div><span>Rating</span><b>{selected.rating || '—'}</b></div>
          </div>
          <div className="drawer-section">
            <div className="drawer-section-head"><h3>Specialisms</h3><button className="text-button">Edit</button></div>
            <div className="tag-picker static">
              {selected.services.map((service) => <span className="badge badge-outline" key={service}>{service}</span>)}
            </div>
          </div>
          <div className="drawer-section">
            <div className="drawer-section-head"><h3>Today’s schedule</h3><span className="badge badge-teal">4 appointments</span></div>
            <div className="mini-schedule">
              {['09:00 · Ava Thompson · Signature Cut', '11:30 · Mia Rodriguez · Balayage', '14:00 · Liam Foster · Signature Cut', '17:00 · Chloe Martin · Gloss & Tone'].map((item) => (
                <div key={item}><Clock3 /><span>{item}</span></div>
              ))}
            </div>
          </div>
          <div className="drawer-primary-actions">
            <button className="btn btn-primary btn-block" onClick={() => { toggleClock(selected.id); setSelected(null); }}>
              {selected.clockedIn ? 'Clock out' : 'Clock in'}
            </button>
            <button className="btn btn-outline btn-block" onClick={() => toast('Message sent to team member.', 'info')}>
              Message {selected.name.split(' ')[0]}
            </button>
          </div>
        </Drawer>
      )}
    </>
  );
}

function dayClass(shift: string) {
  if (shift === 'Off') return 'rota-off';
  if (shift.startsWith('8') || shift.endsWith('8')) return 'rota-long';
  return '';
}
