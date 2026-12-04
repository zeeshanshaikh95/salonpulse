import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock3,
  Download,
  Ellipsis as MoreHorizontal,
  Globe,
  Pencil,
  Plus,
  Scissors,
  Search,
  Tag,
  TrendingUp,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Modal, PageHeader, Progress, SearchInput, Switch } from '../../components/ui';
import { currency } from '../../lib';
import type { Service } from '../../types';

const categories = ['All', 'Hair', 'Colour', 'Skin', 'Nails', 'Barber', 'Bridal'];

export function ServicesPage() {
  const { services, addService, updateService, toggleServiceOnline, toast } = useSalon();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const filtered = useMemo(
    () =>
      services.filter(
        (service) =>
          (category === 'All' || service.category === category) &&
          service.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [services, category, query],
  );

  const online = services.filter((service) => service.online).length;
  const avgPrice = Math.round(services.reduce((sum, service) => sum + service.price, 0) / services.length);
  const avgDuration = Math.round(services.reduce((sum, service) => sum + service.duration, 0) / services.length);
  const margin = Math.round(services.reduce((sum, service) => sum + service.margin, 0) / services.length);

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Your craft, in order."
        description="Set the menu once. SalonPulse handles duration, deposits and online availability everywhere."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Service menu exported as CSV.')}>
              <Download /> Export menu
            </button>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Plus /> Add service
            </button>
          </>
        }
      />

      <div className="services-stats">
        <div><span>Services</span><b>{services.length}</b><em>Across {categories.length - 1} categories</em></div>
        <div><span>Bookable online</span><b>{online}</b><em>{Math.round((online / services.length) * 100)}% of the menu</em></div>
        <div><span>Average price</span><b>{currency(avgPrice)}</b><em>Avg. {avgDuration} minutes</em></div>
        <div><span>Average margin</span><b>{margin}%</b><em>Healthy range</em></div>
      </div>

      <div className="services-toolbar">
        <div className="category-chips">
          {categories.map((item) => (
            <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>
        <SearchInput value={query} onChange={setQuery} placeholder="Search services" />
        <button className="btn btn-outline btn-sm" onClick={() => toast('Bulk price editor opened.', 'info')}>
          <Pencil /> Bulk edit
        </button>
      </div>

      <div className="service-grid">
        {filtered.map((service) => (
          <article className="service-card" key={service.id}>
            <div className="service-card-top">
              <span className={`service-category cat-${service.category.toLowerCase()}`}>{service.category}</span>
              <button className="icon-btn sm" onClick={() => setEditing(service)} aria-label="Edit service">
                <MoreHorizontal />
              </button>
            </div>
            <h3>{service.name}</h3>
            <p>{service.description}</p>
            <div className="service-facts">
              <span><Clock3 /> {service.duration} min</span>
              <span><Tag /> {service.margin}% margin</span>
            </div>
            <div className="service-price-row">
              <b>{currency(service.price)}</b>
              <Switch checked={service.online} onChange={() => toggleServiceOnline(service.id)} label={service.online ? 'Online' : 'Offline'} color="coral" />
            </div>
            <div className="service-bar">
              <Progress value={service.margin} color={service.margin > 75 ? 'var(--teal)' : service.margin > 68 ? 'var(--gold)' : 'var(--coral)'} height={4} />
            </div>
          </article>
        ))}
      </div>

      <div className="services-lower">
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Performance · last 30 days</span>
              <h2>Best sellers</h2>
            </div>
            <button className="panel-link" onClick={() => toast('Full service report opened.', 'info')}>
              Full report <ArrowUpRight />
            </button>
          </div>
          <div className="performer-list">
            {[
              ['Balayage Studio', 38, 12920, 68, '#E8674A'],
              ['Signature Cut & Finish', 64, 9280, 84, '#2F7D6D'],
              ['Gloss & Tone', 31, 5735, 76, '#C29238'],
              ['Skin Reset', 24, 3960, 79, '#7C63B0'],
              ['Gel Manicure', 39, 2925, 81, '#327AA3'],
            ].map(([name, bookings, revenue, marginValue, color], index) => (
              <div className="performer-row" key={name as string}>
                <span className="performer-rank">{String(index + 1).padStart(2, '0')}</span>
                <div className="performer-main">
                  <b>{name}</b>
                  <span>{bookings} bookings · {marginValue}% margin</span>
                  <Progress value={Number(marginValue)} color={color as string} height={4} />
                </div>
                <b>{currency(Number(revenue))}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="panel menu-health">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Menu health</span>
              <h2>Three small wins</h2>
            </div>
            <Globe />
          </div>
          <div className="health-list">
            <div>
              <span className="health-icon coral"><Globe /></span>
              <p><b>2 services are offline.</b> Colour Correction and Bridal Preview are phone-only. That’s intentional, right?</p>
            </div>
            <div>
              <span className="health-icon gold"><TrendingUp /></span>
              <p><b>Express Blowout is underpriced.</b> It runs at 87% margin and books out every week. Consider $75.</p>
            </div>
            <div>
              <span className="health-icon teal"><Scissors /></span>
              <p><b>Bridal Preview takes 150 minutes.</b> Add a 30-minute buffer to protect the next guest.</p>
            </div>
          </div>
          <div className="menu-health-foot">
            <Check />
            <span>Pricing suggestions are based on your own numbers. No AI, no black box.</span>
          </div>
        </section>
      </div>

      {addOpen && (
        <ServiceModal
          onClose={() => setAddOpen(false)}
          onSave={(service) => {
            addService(service);
            setAddOpen(false);
            toast(`${service.name} added to the menu.`);
          }}
        />
      )}

      {editing && (
        <ServiceModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(service) => {
            updateService(editing.id, service);
            setEditing(null);
            toast('Service updated.');
          }}
        />
      )}
    </>
  );
}

function ServiceModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Service;
  onClose: () => void;
  onSave: (service: Omit<Service, 'id'>) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState<Service['category']>(initial?.category ?? 'Hair');
  const [price, setPrice] = useState(String(initial?.price ?? 120));
  const [duration, setDuration] = useState(String(initial?.duration ?? 60));
  const [margin, setMargin] = useState(String(initial?.margin ?? 75));
  const [online, setOnline] = useState(initial?.online ?? true);
  const [description, setDescription] = useState(initial?.description ?? '');

  return (
    <Modal
      title={initial ? 'Edit service' : 'Add a service'}
      description="This is what clients will see when they book."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={!name.trim()}
            onClick={() =>
              onSave({
                name: name.trim(),
                category,
                price: Number(price) || 0,
                duration: Number(duration) || 30,
                margin: Number(margin) || 70,
                online,
                description: description || 'A considered service from our team.',
              })
            }
          >
            <Check /> {initial ? 'Save changes' : 'Add service'}
          </button>
        </>
      }
    >
      <div className="appointment-form">
        <div className="field">
          <label htmlFor="service-name">Service name</label>
          <input id="service-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Signature Cut & Finish" />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="service-category">Category</label>
            <select id="service-category" className="select" value={category} onChange={(event) => setCategory(event.target.value as Service['category'])}>
              {categories.slice(1).map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="service-price">Price</label>
            <input id="service-price" className="input" value={price} onChange={(event) => setPrice(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" />
          </div>
        </div>
        <div className="form-row three">
          <div className="field">
            <label htmlFor="service-duration">Duration (min)</label>
            <input id="service-duration" className="input" value={duration} onChange={(event) => setDuration(event.target.value.replace(/\D/g, ''))} inputMode="numeric" />
          </div>
          <div className="field">
            <label htmlFor="service-margin">Margin %</label>
            <input id="service-margin" className="input" value={margin} onChange={(event) => setMargin(event.target.value.replace(/\D/g, ''))} inputMode="numeric" />
          </div>
          <div className="field">
            <label>Online booking</label>
            <div className="switch-field">
              <Switch checked={online} onChange={() => setOnline((value) => !value)} />
              <span>{online ? 'Bookable online' : 'Phone only'}</span>
            </div>
          </div>
        </div>
        <div className="field">
          <label htmlFor="service-description">Description</label>
          <textarea id="service-description" className="textarea" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What happens in the appointment?" />
        </div>
        <div className="form-hint">
          <Search size={13} /> Clients see this description on your booking page.
        </div>
      </div>
    </Modal>
  );
}
