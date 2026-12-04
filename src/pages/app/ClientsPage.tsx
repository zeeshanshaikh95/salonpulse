import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Camera,
  Check,
  ChevronRight,
  Download,
  FileText,
  Gift,
  Heart,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Scissors,
  Star,
  UserPlus,
  Users,
  WalletCards,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Avatar, Drawer, Modal, PageHeader, SearchInput, StatusBadge } from '../../components/ui';
import { NewAppointmentModal } from '../../components/NewAppointmentModal';
import { currency, prettyDate, timeLabel } from '../../lib';
import type { Client, ClientTag } from '../../types';

const segments: { id: string; label: string }[] = [
  { id: 'all', label: 'All clients' },
  { id: 'VIP', label: 'VIP' },
  { id: 'Member', label: 'Members' },
  { id: 'New', label: 'New' },
  { id: 'Lapsed', label: 'Lapsed' },
  { id: 'Bridal', label: 'Bridal' },
];

const tagTone: Record<string, string> = {
  VIP: 'badge-coral',
  Member: 'badge-plum',
  New: 'badge-teal',
  Lapsed: 'badge-gold',
  Bridal: 'badge-blue',
  Regular: 'badge',
};

export function ClientsPage() {
  const { clients, appointments, addClient, toast } = useSalon();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState('all');
  const [selected, setSelected] = useState<Client | null>(null);
  const [addOpen, setAddOpen] = useState(params.get('new') === '1');
  const [bookOpen, setBookOpen] = useState(false);

  const filtered = useMemo(
    () =>
      clients.filter((client) => {
        const matchesQuery =
          client.name.toLowerCase().includes(query.toLowerCase()) ||
          client.phone.includes(query) ||
          client.email.toLowerCase().includes(query.toLowerCase());
        const matchesSegment = segment === 'all' || client.tags.includes(segment as ClientTag);
        return matchesQuery && matchesSegment;
      }),
    [clients, query, segment],
  );

  const totalSpend = clients.reduce((sum, client) => sum + client.lifetimeSpend, 0);
  const members = clients.filter((client) => client.tags.includes('Member')).length;
  const newClients = clients.filter((client) => client.tags.includes('New')).length;
  const lapsed = clients.filter((client) => client.tags.includes('Lapsed')).length;

  const exportCsv = () => {
    const header = ['Name', 'Phone', 'Email', 'Tags', 'Visits', 'Lifetime spend', 'Last visit', 'Loyalty points'];
    const rows = filtered.map((client) => [
      client.name,
      client.phone,
      client.email,
      client.tags.join(' / '),
      client.visits,
      client.lifetimeSpend,
      client.lastVisit,
      client.loyaltyPoints,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'salonpulse-clients.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    toast(`${filtered.length} clients exported to CSV.`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Clients & relationships"
        title="People, not rows."
        description={`${clients.length} client records, ${members} members, and ${newClients} new faces. Click any name to see their visits and notes.`}
        actions={
          <>
            <button className="btn btn-outline" onClick={exportCsv}>
              <Download /> Export CSV
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setAddOpen(true);
                setParams({ new: '1' });
              }}
            >
              <UserPlus /> Add client
            </button>
          </>
        }
      />

      <div className="client-summary">
        <div>
          <span>Total clients</span>
          <b>{clients.length}</b>
          <em>+18 this month</em>
        </div>
        <div>
          <span>Lifetime value</span>
          <b>{currency(totalSpend)}</b>
          <em>Avg. {currency(Math.round(totalSpend / clients.length))} / client</em>
        </div>
        <div>
          <span>Member share</span>
          <b>{Math.round((members / clients.length) * 100)}%</b>
          <em>{members} active members</em>
        </div>
        <div>
          <span>Needs a nudge</span>
          <b>{lapsed}</b>
          <em>No visit in 90+ days</em>
        </div>
      </div>

      <div className="client-toolbar">
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, phone or email" className="client-search" />
        <div className="segment-tabs">
          {segments.map((item) => (
            <button
              key={item.id}
              className={segment === item.id ? 'active' : ''}
              onClick={() => setSegment(item.id)}
            >
              {item.label}
              {item.id === 'all' && <span>{clients.length}</span>}
            </button>
          ))}
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => toast('Advanced filters opened.', 'info')}>
          <FileText /> Filters
        </button>
      </div>

      <div className="table-card">
        <div className="data-table-wrap">
          <table className="data-table clients-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Tags</th>
                <th>Visits</th>
                <th>Lifetime value</th>
                <th>Last visit</th>
                <th>Next visit</th>
                <th>Points</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => {
                const next = appointments.find(
                  (appointment) =>
                    appointment.clientId === client.id &&
                    (appointment.status === 'confirmed' || appointment.status === 'checked-in'),
                );
                return (
                  <tr key={client.id} onClick={() => setSelected(client)} className="clickable-row">
                    <td>
                      <div className="table-person">
                        <Avatar name={client.name} color={client.color} />
                        <span>
                          <b>{client.name}</b>
                          <em>{client.phone}</em>
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="table-tags">
                        {client.tags.slice(0, 2).map((tag) => (
                          <span className={`badge ${tagTone[tag] ?? 'badge'}`} key={tag}>{tag}</span>
                        ))}
                      </div>
                    </td>
                    <td>{client.visits}</td>
                    <td className="table-money">{currency(client.lifetimeSpend)}</td>
                    <td>{prettyDate(client.lastVisit)}</td>
                    <td>
                      {next ? (
                        <span className="next-visit">
                          {prettyDate(next.date)} · {timeLabel(next.start)}
                        </span>
                      ) : (
                        <span className="muted">Not booked</span>
                      )}
                    </td>
                    <td>
                      <span className="points-cell"><Star /> {client.loyaltyPoints}</span>
                    </td>
                    <td>
                      <button className="icon-btn sm" aria-label={`Open ${client.name}`}>
                        <ChevronRight />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty">
            <Users size={24} />
            <strong>No clients match that search.</strong>
            <span>Try a different name or clear the segment filter.</span>
          </div>
        )}
        <div className="table-foot">
          <span>Showing {filtered.length} of {clients.length} clients</span>
          <div className="pagination">
            <button disabled>Previous</button>
            <span>1</span>
            <button disabled>Next</button>
          </div>
        </div>
      </div>

      {selected && (
        <ClientDrawer
          client={selected}
          onClose={() => setSelected(null)}
          onBook={() => setBookOpen(true)}
        />
      )}

      {(addOpen || params.get('new') === '1') && (
        <AddClientModal
          onClose={() => {
            setAddOpen(false);
            setParams({});
          }}
          onSave={(client) => {
            addClient(client);
            setAddOpen(false);
            setParams({});
            toast(`${client.name} added to your client book.`);
          }}
        />
      )}

      {bookOpen && <NewAppointmentModal onClose={() => setBookOpen(false)} />}
    </>
  );
}

function ClientDrawer({
  client,
  onClose,
  onBook,
}: {
  client: Client;
  onClose: () => void;
  onBook: () => void;
}) {
  const { appointments, memberships, toast } = useSalon();
  const [tab, setTab] = useState<'overview' | 'timeline' | 'notes' | 'photos'>('overview');
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<string[]>([
    'Prefers a quiet appointment. Oat milk latte, no music at the chair.',
    'Allergy patch test completed 12 Apr 2025. No reaction.',
  ]);
  const clientAppointments = appointments
    .filter((appointment) => appointment.clientId === client.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const plan = memberships.find((item) => item.id === client.memberPlanId);

  return (
    <Drawer
      title={
        <span className="drawer-title-person">
          <Avatar name={client.name} color={client.color} size="lg" />
          <span>
            <b>{client.name}</b>
            <em>{client.phone}</em>
          </span>
        </span>
      }
      subtitle={
        <div className="drawer-client-tags">
          {client.tags.map((tag) => (
            <span className={`badge ${tagTone[tag] ?? 'badge'}`} key={tag}>{tag}</span>
          ))}
          {plan && <span className="badge badge-plum">{plan.name} member</span>}
        </div>
      }
      onClose={onClose}
      wide
    >
      <div className="client-quick-actions">
        <button className="btn btn-primary btn-sm" onClick={onBook}>
          <CalendarPlus /> Book
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => toast('SMS composer opened.', 'info')}>
          <MessageSquare /> Message
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => toast('Calling…', 'info')}>
          <Phone /> Call
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => toast('Receipt history opened.', 'info')}>
          <WalletCards /> Wallet
        </button>
      </div>

      <div className="client-stat-row">
        <div><span>Visits</span><b>{client.visits}</b></div>
        <div><span>Lifetime</span><b>{currency(client.lifetimeSpend)}</b></div>
        <div><span>Points</span><b>{client.loyaltyPoints}</b></div>
        <div><span>Last visit</span><b>{prettyDate(client.lastVisit)}</b></div>
      </div>

      <div className="tabs drawer-tabs" role="tablist">
        {[
          ['overview', 'Overview'],
          ['timeline', 'Timeline'],
          ['notes', 'Notes'],
          ['photos', 'Photos'],
        ].map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? 'active' : ''}
            onClick={() => setTab(id as typeof tab)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="client-overview">
          <div className="client-detail-list">
            <div><Phone /><span><em>Phone</em><b>{client.phone}</b></span></div>
            <div><Mail /><span><em>Email</em><b>{client.email}</b></span></div>
            <div><CalendarDays /><span><em>Last visit</em><b>{prettyDate(client.lastVisit, { weekday: 'long', month: 'long', day: 'numeric' })}</b></span></div>
            <div><Heart /><span><em>Preferences</em><b>Quiet chair · Oat milk · No fragrance</b></span></div>
          </div>

          {client.formula && (
            <div className="formula-card">
              <span>Colour formula</span>
              <p>{client.formula}</p>
              <em>Last colour · {prettyDate(client.lastVisit)} · Luca Moretti</em>
            </div>
          )}

          <div className="drawer-section">
            <div className="drawer-section-head">
              <h3>Next appointment</h3>
              <span className="badge badge-outline">Upcoming</span>
            </div>
            {clientAppointments.filter((item) => item.status === 'confirmed').slice(0, 1).map((appointment) => (
              <div className="client-upcoming" key={appointment.id}>
                <span className="client-upcoming-date">
                  <b>{prettyDate(appointment.date, { day: 'numeric' })}</b>
                  <em>{prettyDate(appointment.date, { month: 'short' })}</em>
                </span>
                <div>
                  <b>{appointment.serviceName}</b>
                  <span>{timeLabel(appointment.start)} · {appointment.staffName}</span>
                </div>
                <StatusBadge status={appointment.status} />
              </div>
            ))}
            {clientAppointments.filter((item) => item.status === 'confirmed').length === 0 && (
              <p className="drawer-note">No upcoming appointment. A rebook nudge is scheduled for tomorrow.</p>
            )}
          </div>

          {plan && (
            <div className="member-card" style={{ borderColor: plan.color }}>
              <span className="member-card-icon" style={{ background: plan.color }}><WalletCards /></span>
              <div>
                <span>Active membership</span>
                <b>{plan.name}</b>
                <em>{currency(plan.price)} / {plan.interval} · renews on the 1st</em>
              </div>
              <span className="badge badge-teal">Active</span>
            </div>
          )}
        </div>
      )}

      {tab === 'timeline' && (
        <div className="client-timeline">
          {clientAppointments.map((appointment) => (
            <div className="timeline-row" key={appointment.id}>
              <div className="timeline-date">
                <b>{prettyDate(appointment.date, { day: 'numeric' })}</b>
                <span>{prettyDate(appointment.date, { month: 'short' })}</span>
              </div>
              <div className="timeline-dot" />
              <div className="timeline-card">
                <div>
                  <b>{appointment.serviceName}</b>
                  <StatusBadge status={appointment.status} />
                </div>
                <span>{appointment.staffName} · {timeLabel(appointment.start)} · {currency(appointment.price)}</span>
                {appointment.notes && <em>{appointment.notes}</em>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'notes' && (
        <div className="notes-panel">
          <div className="note-composer">
            <textarea
              className="textarea"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add something the next person should know…"
            />
            <button
              className="btn btn-primary btn-sm"
              disabled={!note.trim()}
              onClick={() => {
                if (!note.trim()) return;
                setNotes((current) => [note.trim(), ...current]);
                setNote('');
                toast('Note saved to the client record.');
              }}
            >
              <Plus /> Save note
            </button>
          </div>
          <div className="note-list">
            {notes.map((item, index) => (
              <div className="note-card" key={index}>
                <span className="note-avatar"><FileText /></span>
                <div>
                  <p>{item}</p>
                  <span>Jordan Lee · {index === 0 ? 'Just now' : '12 Apr 2025'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'photos' && (
        <div className="photo-grid">
          {['Before · April', 'After · April', 'Before · February', 'After · February'].map((label, index) => (
            <div className={`photo-tile photo-${index}`} key={label}>
              <Camera />
              <span>{label}</span>
            </div>
          ))}
          <button className="photo-add">
            <Plus />
            <span>Add photo</span>
          </button>
        </div>
      )}
    </Drawer>
  );
}

function AddClientModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (client: Omit<Client, 'id' | 'color' | 'visits' | 'lifetimeSpend' | 'loyaltyPoints'>) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<ClientTag[]>(['New']);

  const submit = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      phone: phone || '+1 (000) 000-0000',
      email: email || 'hello@example.com',
      tags,
      lastVisit: new Date().toISOString().slice(0, 10),
      notes,
    });
  };

  return (
    <Modal
      title="Add a client"
      description="A few details now save a hundred questions later."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!name.trim()} onClick={submit}>
            <UserPlus /> Add client
          </button>
        </>
      }
    >
      <div className="appointment-form">
        <div className="field">
          <label htmlFor="client-name">Full name</label>
          <input id="client-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ava Thompson" />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="client-phone">Phone</label>
            <input id="client-phone" className="input" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 (917) 555-0128" />
          </div>
          <div className="field">
            <label htmlFor="client-email">Email</label>
            <input id="client-email" className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ava@email.com" />
          </div>
        </div>
        <div className="field">
          <label>Tags</label>
          <div className="tag-picker">
            {(['New', 'VIP', 'Member', 'Bridal', 'Regular'] as ClientTag[]).map((tag) => (
              <button
                key={tag}
                className={tags.includes(tag) ? 'active' : ''}
                onClick={() =>
                  setTags((current) =>
                    current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
                  )
                }
              >
                {tags.includes(tag) && <Check />} {tag}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="client-notes">Notes</label>
          <textarea id="client-notes" className="textarea" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Preferences, allergies, how they found you…" />
        </div>
        <div className="form-hint">
          <Gift size={13} /> We’ll create a welcome offer and a rebook reminder automatically.
        </div>
      </div>
    </Modal>
  );
}
