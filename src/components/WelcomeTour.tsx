import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  Info,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Modal } from './ui';

const steps = [
  {
    icon: LayoutDashboard,
    kicker: 'Your home screen',
    title: 'This is your day at a glance.',
    text: 'The Home screen shows what is happening today: who is booked, who has arrived, how much you have taken, and anything that needs your attention.',
    note: 'You do not need to understand every number. Start with the big ones at the top.',
  },
  {
    icon: Menu,
    kicker: 'The left menu',
    title: 'Everything has a clear home.',
    text: 'Use the menu on the left to move around. Appointments, clients, payments, messages and stock are all grouped in plain language.',
    note: 'On a phone, tap the three lines at the top to open the menu.',
  },
  {
    icon: CalendarPlus,
    kicker: 'The coral New button',
    title: 'Add something from anywhere.',
    text: 'The red New button at the top lets you book an appointment without losing your place. The Help button is always beside it.',
    note: 'If you are ever unsure, open Help. It does not change anything.',
  },
  {
    icon: ShieldCheck,
    kicker: 'Your work is safe',
    title: 'We save as you go — and you can take a copy.',
    text: 'SalonPulse saves your work in this browser automatically. Before you log out, it downloads a backup file so you can open the same workspace on another day or computer.',
    note: 'Keep the downloaded .salonpulse.json file somewhere easy to find, like your Documents folder.',
  },
];

export function WelcomeTour({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const Icon = current.icon;
  const last = step === steps.length - 1;

  return (
    <Modal
      title="Welcome to SalonPulse"
      description="A one-minute look around. You can skip at any time."
      onClose={onDone}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onDone}>
            Skip tour
          </button>
          <div className="tour-footer-nav">
            {step > 0 && (
              <button className="btn btn-outline" onClick={() => setStep((value) => value - 1)}>
                <ArrowLeft /> Back
              </button>
            )}
            <button
              className="btn btn-primary"
              onClick={() => (last ? onDone() : setStep((value) => value + 1))}
            >
              {last ? (
                <>
                  Start using SalonPulse <Check />
                </>
              ) : (
                <>
                  Next <ArrowRight />
                </>
              )}
            </button>
          </div>
        </>
      }
    >
      <div className="welcome-tour">
        <div className="welcome-tour-visual">
          <span className="welcome-tour-icon"><Icon /></span>
          <span className="welcome-tour-spark spark-one" />
          <span className="welcome-tour-spark spark-two" />
          <span className="welcome-tour-step">{step + 1} / {steps.length}</span>
        </div>
        <span className="welcome-tour-kicker"><Sparkles /> {current.kicker}</span>
        <h3>{current.title}</h3>
        <p>{current.text}</p>
        <div className="welcome-tour-note">
          <Info />
          <span>{current.note}</span>
        </div>
        <div className="welcome-tour-dots" aria-label={`Step ${step + 1} of ${steps.length}`}>
          {steps.map((item, index) => (
            <button
              key={item.title}
              className={index === step ? 'active' : index < step ? 'done' : ''}
              onClick={() => setStep(index)}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
