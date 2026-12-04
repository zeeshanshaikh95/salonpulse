import { useMemo, useState } from 'react';
import { CalendarPlus, Check } from 'lucide-react';
import { useSalon } from '../store';
import { Modal } from './ui';
import { dayKey, timeLabel } from '../lib';

export function NewAppointmentModal({
  onClose,
  defaultDate,
  defaultStaff,
  defaultTime,
}: {
  onClose: () => void;
  defaultDate?: string;
  defaultStaff?: string;
  defaultTime?: string;
}) {
  const { clients, services, staff, addAppointment, toast } = useSalon();
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [serviceId, setServiceId] = useState(services[0]?.id ?? '');
  const [staffId, setStaffId] = useState(defaultStaff ?? staff[0]?.id ?? '');
  const [date, setDate] = useState(defaultDate ?? dayKey(0));
  const [time, setTime] = useState(defaultTime ?? '10:00');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState<'Phone' | 'Walk-in' | 'Online' | 'Rebook'>('Phone');
  const [deposit, setDeposit] = useState(false);

  const service = useMemo(
    () => services.find((item) => item.id === serviceId) ?? services[0],
    [serviceId, services],
  );
  const member = useMemo(() => staff.find((item) => item.id === staffId) ?? staff[0], [staffId, staff]);
  const client = useMemo(
    () => clients.find((item) => item.id === clientId) ?? clients[0],
    [clientId, clients],
  );

  const submit = () => {
    if (!client || !service || !member) return;
    addAppointment({
      clientId: client.id,
      clientName: client.name,
      serviceId: service.id,
      serviceName: service.name,
      staffId: member.id,
      staffName: member.name,
      date,
      start: time,
      duration: service.duration,
      price: service.price,
      status: 'confirmed',
      room: member.id === 'ines' ? 'Skin Room 1' : member.id === 'nia' ? 'Nail Bar 1' : 'Chair 1',
      notes,
      source,
      depositPaid: deposit,
    });
    toast(`${client.name} booked for ${service.name}.`);
    onClose();
  };

  return (
    <Modal
      title="New appointment"
      description="Find a gap, lock it in, and send the confirmation."
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} type="button">
            <CalendarPlus /> Book appointment
          </button>
        </>
      }
    >
      <div className="appointment-form">
        <div className="field">
          <label htmlFor="appt-client">Client</label>
          <select
            id="appt-client"
            className="select"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
          >
            {clients.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.phone}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="appt-service">Service</label>
            <select
              id="appt-service"
              className="select"
              value={serviceId}
              onChange={(event) => setServiceId(event.target.value)}
            >
              {services.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · ${item.price}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="appt-staff">Team member</label>
            <select
              id="appt-staff"
              className="select"
              value={staffId}
              onChange={(event) => setStaffId(event.target.value)}
            >
              {staff.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.role}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row three">
          <div className="field">
            <label htmlFor="appt-date">Date</label>
            <input
              id="appt-date"
              className="input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="appt-time">Start time</label>
            <input
              id="appt-time"
              className="input"
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="appt-source">Source</label>
            <select
              id="appt-source"
              className="select"
              value={source}
              onChange={(event) => setSource(event.target.value as typeof source)}
            >
              <option>Phone</option>
              <option>Walk-in</option>
              <option>Online</option>
              <option>Rebook</option>
            </select>
          </div>
        </div>
        <div className="appointment-summary">
          <div>
            <span>Service</span>
            <b>{service?.name}</b>
          </div>
          <div>
            <span>Duration</span>
            <b>{service?.duration} min</b>
          </div>
          <div>
            <span>Price</span>
            <b>${service?.price}</b>
          </div>
          <div>
            <span>Start</span>
            <b>{timeLabel(time)}</b>
          </div>
        </div>
        <div className="field">
          <label htmlFor="appt-notes">Notes for the team</label>
          <textarea
            id="appt-notes"
            className="textarea"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Preferences, allergies, occasion…"
          />
        </div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={deposit}
            onChange={(event) => setDeposit(event.target.checked)}
          />
          Deposit collected
        </label>
        {service && service.duration >= 150 && (
          <div className="form-hint">
            <Check size={13} /> This is a long appointment. Consider placing a buffer afterwards.
          </div>
        )}
      </div>
    </Modal>
  );
}
