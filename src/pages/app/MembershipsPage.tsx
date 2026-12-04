import { useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CreditCard,
  Gift,
  Plus,
  Star,
  TrendingUp,
  Users,
  WalletCards,
  Zap,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Avatar, Modal, PageHeader, Progress, Switch } from '../../components/ui';
import { currency, prettyDate } from '../../lib';
import type { MembershipPlan } from '../../types';

export function MembershipsPage() {
  const { memberships, clients, addMembership, toast } = useSalon();
  const [addOpen, setAddOpen] = useState(false);
  const [tab, setTab] = useState<'plans' | 'members' | 'packages'>('plans');
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('119');

  const mrr = memberships.reduce((sum, plan) => sum + (plan.interval === 'month' ? plan.price * plan.members : (plan.price * plan.members) / 12), 0);
  const members = memberships.reduce((sum, plan) => sum + plan.members, 0);
  const memberClients = clients.filter((client) => client.memberPlanId);

  return (
    <>
      <PageHeader
        eyebrow="Monthly memberships"
        title="Relationships that renew."
        description="Clients who pay you every month, packages they pay for upfront, and credits they have left to use."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Billing run preview opened.', 'info')}>
              <CreditCard /> Billing run
            </button>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Plus /> New plan
            </button>
          </>
        }
      />

      <div className="membership-stats">
        <div><span>Monthly income</span><b>{currency(Math.round(mrr))}</b><em><TrendingUp /> +14% this quarter</em></div>
        <div><span>Active members</span><b>{members}</b><em>{Math.round((members / clients.length) * 100)}% of your client book</em></div>
        <div><span>Renewal rate</span><b>92%</b><em>Members stay 2.4× longer</em></div>
        <div><span>Unused prepaid</span><b>$1,840</b><em>Expiring in 30 days</em></div>
      </div>

      <div className="membership-toolbar">
        <div className="tabs">
          <button className={tab === 'plans' ? 'active' : ''} onClick={() => setTab('plans')}>Plans</button>
          <button className={tab === 'members' ? 'active' : ''} onClick={() => setTab('members')}>Members</button>
          <button className={tab === 'packages' ? 'active' : ''} onClick={() => setTab('packages')}>Packages & credits</button>
        </div>
        <span className="ai-free-pill"><Zap /> No lock-in, ever</span>
      </div>

      {tab === 'plans' && (
        <div className="membership-grid">
          {memberships.map((plan) => (
            <article className="membership-card" key={plan.id} style={{ '--plan-color': plan.color } as React.CSSProperties}>
              <div className="membership-card-top">
                <span className="membership-mark" style={{ background: plan.color }}><WalletCards /></span>
                <Switch checked={plan.active} onChange={() => toast('Plan availability updated.', 'info')} />
              </div>
              <h3>{plan.name}</h3>
              <div className="membership-price">
                <b>{currency(plan.price)}</b>
                <span>/ {plan.interval}</span>
              </div>
              <span className="membership-members"><Users /> {plan.members} active members</span>
              <ul>
                {plan.perks.map((perk) => <li key={perk}><Check /> {perk}</li>)}
              </ul>
              <div className="membership-card-foot">
                <div>
                  <span>Monthly value</span>
                  <b>{currency(plan.interval === 'month' ? plan.price * plan.members : Math.round((plan.price * plan.members) / 12))}</b>
                </div>
                <button className="btn btn-sm btn-outline" onClick={() => toast(`${plan.name} plan editor opened.`, 'info')}>
                  Manage <ArrowUpRight />
                </button>
              </div>
              <div className="membership-bar">
                <span style={{ width: `${Math.min(100, (plan.members / 150) * 100)}%`, background: plan.color }} />
              </div>
            </article>
          ))}
          <button className="membership-add" onClick={() => setAddOpen(true)}>
            <span><Plus /></span>
            <b>Create a plan</b>
            <em>Build a ritual your clients want to keep.</em>
          </button>
        </div>
      )}

      {tab === 'members' && (
        <div className="table-card">
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Plan</th>
                  <th>Joined</th>
                  <th>Visits used</th>
                  <th>Renews</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {memberClients.map((client, index) => {
                  const plan = memberships.find((item) => item.id === client.memberPlanId)!;
                  return (
                    <tr key={client.id}>
                      <td>
                        <div className="table-person">
                          <Avatar name={client.name} color={client.color} size="sm" />
                          <span><b>{client.name}</b><em>{client.email}</em></span>
                        </div>
                      </td>
                      <td><span className="badge" style={{ background: `color-mix(in srgb, ${plan.color} 14%, white)`, color: plan.color }}>{plan.name}</span></td>
                      <td>{prettyDate(client.lastVisit)}</td>
                      <td>
                        <div className="usage-cell">
                          <span>{1 + (index % 3)} / {plan.name === 'The Atelier' ? 2 : 1} this month</span>
                          <Progress value={((1 + (index % 3)) / (plan.name === 'The Atelier' ? 2 : 1)) * 100} color={plan.color} height={4} />
                        </div>
                      </td>
                      <td>{prettyDate('2026-06-01')}</td>
                      <td><span className="badge badge-teal">Active</span></td>
                      <td><button className="icon-btn sm" onClick={() => toast('Member record opened.', 'info')}><ArrowUpRight /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="table-foot">
            <span>{memberClients.length} members shown</span>
            <span>Next billing run · 1 June</span>
          </div>
        </div>
      )}

      {tab === 'packages' && (
        <div className="package-layout">
          <div className="package-grid">
            {[
              ['Glow Five', 5, 450, 520, 'Five express blowouts', '#E8674A'],
              ['Colour Club', 3, 480, 555, 'Three gloss & tone visits', '#2F7D6D'],
              ['Skin Ritual', 4, 560, 660, 'Four Skin Reset facials', '#7C63B0'],
              ['Bridal Party', 6, 780, 900, 'Bride + five guests', '#C29238'],
            ].map(([name, sessions, price, value, detail, color]) => (
              <article className="package-card" key={name as string}>
                <div className="package-card-top">
                  <span className="package-icon" style={{ background: color as string }}><Gift /></span>
                  <span className="badge badge-teal">Save {currency(Number(value) - Number(price))}</span>
                </div>
                <h3>{name}</h3>
                <p>{detail}</p>
                <div className="package-price"><b>{currency(Number(price))}</b><span>{sessions} sessions</span></div>
                <div className="package-foot">
                  <span><Star /> 24 sold</span>
                  <button className="btn btn-sm btn-outline" onClick={() => toast(`${name} package editor opened.`, 'info')}>Manage</button>
                </div>
              </article>
            ))}
          </div>
          <aside className="panel prepaid-panel">
            <div className="panel-head">
              <div>
                <span className="panel-kicker">Credits</span>
                <h2>Prepaid wallet</h2>
              </div>
              <WalletCards />
            </div>
            <div className="prepaid-total">
              <span>Outstanding balance</span>
              <b>$8,420</b>
              <em>Across 142 packages</em>
            </div>
            <div className="prepaid-list">
              {[
                ['Ava Thompson', 'Glow Five', 3, 5, '#E8674A'],
                ['Sofia Patel', 'Skin Ritual', 1, 4, '#D06E9A'],
                ['Priya Nair', 'Bridal Party', 5, 6, '#7C63B0'],
                ['Liam Foster', 'Colour Club', 2, 3, '#2F7D6D'],
              ].map(([name, pack, used, total, color]) => (
                <div className="prepaid-row" key={name as string}>
                  <Avatar name={name as string} color={color as string} size="sm" />
                  <div><b>{name}</b><span>{pack}</span></div>
                  <span>{used} / {total}</span>
                  <Progress value={(Number(used) / Number(total)) * 100} color={color as string} height={4} />
                </div>
              ))}
            </div>
            <button className="btn btn-outline btn-sm btn-block" onClick={() => toast('Credit ledger opened.', 'info')}>
              View all credits
            </button>
          </aside>
        </div>
      )}

      {addOpen && (
        <Modal
          title="Create a membership"
          description="A recurring ritual your clients can feel."
          onClose={() => setAddOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setAddOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                disabled={!newPlanName.trim()}
                onClick={() => {
                  addMembership({
                    name: newPlanName.trim(),
                    price: Number(newPlanPrice) || 119,
                    interval: 'month',
                    members: 0,
                    perks: ['1 signature service / month', '10% off retail', 'Priority booking'],
                    color: '#2F7D6D',
                  });
                  setAddOpen(false);
                  setNewPlanName('');
                  toast('Membership plan created.');
                }}
              >
                <Plus /> Create plan
              </button>
            </>
          }
        >
          <div className="appointment-form">
            <div className="field">
              <label htmlFor="plan-name">Plan name</label>
              <input id="plan-name" className="input" value={newPlanName} onChange={(event) => setNewPlanName(event.target.value)} placeholder="The Sunday Reset" />
            </div>
            <div className="form-row three">
              <div className="field">
                <label htmlFor="plan-price">Price</label>
                <input id="plan-price" className="input" value={newPlanPrice} onChange={(event) => setNewPlanPrice(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" />
              </div>
              <div className="field">
                <label htmlFor="plan-interval">Billing</label>
                <select id="plan-interval" className="select"><option>Monthly</option><option>Yearly</option></select>
              </div>
              <div className="field">
                <label htmlFor="plan-credits">Credits</label>
                <input id="plan-credits" className="input" defaultValue="1" inputMode="numeric" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="plan-perks">Perks (one per line)</label>
              <textarea id="plan-perks" className="textarea" defaultValue={'1 signature service / month\n10% off retail\nPriority booking'} />
            </div>
            <div className="form-hint">
              <CalendarDays /> Members are billed on the same day each month. Cancel anytime.
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
