import type { ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarPlus,
  Check,
  CreditCard,
  Download,
  GraduationCap,
  Info,
  LifeBuoy,
  Megaphone,
  ShieldCheck,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSalon } from '../store';
import { Drawer } from './ui';
import { DownloadBackupButton, RestoreBackupButton } from './WorkspaceBackup';

const tasks = [
  {
    icon: CalendarPlus,
    title: 'Book an appointment',
    detail: 'Find a time for a client and put it on the calendar.',
    to: '/app/calendar?new=1',
  },
  {
    icon: UserCheck,
    title: 'Check someone in',
    detail: 'Tell the team that a client has arrived.',
    to: '/app/front-desk',
  },
  {
    icon: CreditCard,
    title: 'Take a payment',
    detail: 'Add services or products, then take card, cash or a gift card.',
    to: '/app/pos',
  },
  {
    icon: UserPlus,
    title: 'Add a client',
    detail: 'Save their name, number and anything the team should know.',
    to: '/app/clients?new=1',
  },
  {
    icon: Megaphone,
    title: 'Send an offer',
    detail: 'Email or text a group of clients with a message you write.',
    to: '/app/marketing?new=1',
  },
];

const glossary = [
  {
    term: 'Booking',
    meaning: 'An appointment in the calendar. It has a client, a service and a team member.',
  },
  {
    term: 'Check in',
    meaning: 'Telling SalonPulse that the client has arrived. They move to the front desk queue.',
  },
  {
    term: 'Checkout',
    meaning: 'Taking payment for the services and products on a ticket.',
  },
  {
    term: 'Membership',
    meaning: 'A client who pays you every month for services or perks.',
  },
  {
    term: 'Campaign',
    meaning: 'A message sent by email, text or WhatsApp to a group of clients.',
  },
  {
    term: 'Backup',
    meaning: 'A file you download that contains your whole workspace, so you can restore it later.',
  },
];

export function HelpCenter({
  onClose,
  onReplayTour,
}: {
  onClose: () => void;
  onReplayTour: () => void;
}) {
  const navigate = useNavigate();
  const { toast } = useSalon();

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <Drawer
      title={<span className="help-title"><LifeBuoy /> Help & guide</span>}
      subtitle="Plain answers, no jargon. Everything you need is still here."
      onClose={onClose}
      wide
    >
      <div className="help-intro">
        <span className="help-intro-icon"><Info /></span>
        <div>
          <b>Hi Jordan. What would you like to do?</b>
          <span>Pick a task and we’ll take you straight there. The full menu stays on the left.</span>
        </div>
      </div>

      <section className="help-section">
        <div className="help-section-title">
          <span>Do something now</span>
          <span className="badge badge-teal">One click</span>
        </div>
        <div className="help-task-list">
          {tasks.map((task) => {
            const Icon = task.icon;
            return (
              <button key={task.title} onClick={() => go(task.to)}>
                <span className="help-task-icon"><Icon /></span>
                <span>
                  <b>{task.title}</b>
                  <em>{task.detail}</em>
                </span>
                <ArrowRight />
              </button>
            );
          })}
        </div>
      </section>

      <section className="help-section">
        <div className="help-section-title">
          <span>Keep your work safe</span>
          <span className="badge badge-gold">Important</span>
        </div>
        <div className="help-backup-card">
          <span className="help-backup-icon"><ShieldCheck /></span>
          <div>
            <b>Your workspace saves automatically in this browser.</b>
            <p>
              Before you log out or move to another computer, download a backup file. It contains
              your clients, bookings, services and payments. You can restore it on the login screen.
            </p>
            <div className="help-backup-actions">
              <DownloadBackupButton
                className="btn btn-primary btn-sm"
                label="Download my workspace"
              />
              <RestoreBackupButton
                className="btn btn-outline btn-sm"
                label="Restore a saved file"
                onRestored={() => {
                  onClose();
                  navigate('/app');
                }}
              />
            </div>
          </div>
        </div>
        <button
          className="help-replay"
          onClick={() => {
            onClose();
            onReplayTour();
          }}
        >
          <GraduationCap />
          <span>
            <b>Show me around again</b>
            <em>Replay the welcome tour.</em>
          </span>
          <ArrowRight />
        </button>
      </section>

      <section className="help-section">
        <div className="help-section-title">
          <span>What the words mean</span>
          <BookOpen />
        </div>
        <div className="help-glossary">
          {glossary.map((item) => (
            <details key={item.term}>
              <summary>{item.term}<span>+</span></summary>
              <p>{item.meaning}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="help-section help-contact">
        <div>
          <b>Still stuck?</b>
          <span>Send us a note and a real person will help.</span>
        </div>
        <a className="btn btn-outline btn-sm" href="mailto:hello@zstech.space">
          Email support <ArrowRight />
        </a>
      </section>

      <div className="help-foot">
        <Check /> You can reopen this guide any time from the Help button at the top.
      </div>
    </Drawer>
  );
}

export function HelpHint({ children, title }: { children: ReactNode; title: string }) {
  return (
    <span className="help-hint" title={title}>
      {children}
      <Info aria-hidden="true" />
    </span>
  );
}
