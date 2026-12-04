import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Lock, Mail, ShieldCheck, Upload } from 'lucide-react';
import { Logo } from '../components/ui';
import { RestoreBackupButton } from '../components/WorkspaceBackup';
import { useSalon } from '../store';

export function LoginPage() {
  const navigate = useNavigate();
  const { toast } = useSalon();
  const [email, setEmail] = useState('jordan@gildedroom.com');
  const [password, setPassword] = useState('salonpulse');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);

  const enter = () => {
    try {
      localStorage.setItem('salonpulse:session', JSON.stringify({ email, at: Date.now() }));
    } catch {
      /* ignore */
    }
    toast('Welcome back to SalonPulse.');
    navigate('/app');
  };

  return (
    <div className="login-page">
      <aside className="login-art">
        <div className="login-art-inner">
          <Link to="/"><Logo light /></Link>
          <div className="login-quote">
            <span className="eyebrow">A calmer way to run the floor</span>
            <h1 className="display">
              The salon runs on rhythm.
              <br />
              <em>Find yours.</em>
            </h1>
            <p>Every chair, client and conversation — in one place that feels like yours.</p>
          </div>
          <div className="login-art-stats">
            <div><b>4,200+</b><span>salons in rhythm</span></div>
            <div><b>2.1m</b><span>appointments a month</span></div>
            <div><b>99.99%</b><span>uptime</span></div>
          </div>
          <div className="login-pulse">
            <svg viewBox="0 0 640 100" fill="none" aria-hidden="true">
              <path d="M0 58h92l18-32 30 68 28-82 30 88 24-54 20 34 18-22h86l14-22 20 44 24-62 26 78 18-38 16 22h80" stroke="var(--lime)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
            </svg>
          </div>
          <div className="login-art-foot">
            <span>© {new Date().getFullYear()} ZSTech</span>
            <span>salon.zstech.space</span>
          </div>
        </div>
      </aside>

      <main className="login-main">
        <div className="login-card">
          <Link to="/" className="login-back"><ArrowLeft /> Back to site</Link>
          <span className="eyebrow">Welcome back</span>
          <h2 className="display">Sign in to your workspace.</h2>
          <p className="login-sub">Good to see you, Jordan. The floor is waiting.</p>

          <div className="login-demo">
            <div>
              <span className="badge badge-lime">Demo</span>
              <b>Explore with sample data</b>
              <em>No signup. No card. Everything is interactive.</em>
            </div>
            <button className="btn btn-ink btn-sm" onClick={enter}>Enter demo <ArrowRight /></button>
          </div>

          <div className="login-divider"><span>or use your account</span></div>

          <form
            className="login-form"
            onSubmit={(event) => {
              event.preventDefault();
              enter();
            }}
          >
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <div className="login-input-wrap">
                <Mail />
                <input id="login-email" className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <Lock />
                <input id="login-password" className="input" type={show ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required />
                <button type="button" onClick={() => setShow((value) => !value)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
            <div className="login-options">
              <label className="checkbox">
                <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                Remember me
              </label>
              <button type="button" className="text-button">Forgot password?</button>
            </div>
            <button className="btn btn-primary btn-block btn-lg" type="submit">
              Sign in <ArrowRight />
            </button>
          </form>

          <p className="login-signup">
            New to SalonPulse? <Link to="/app">Start a 14-day free trial</Link>
          </p>

          <div className="login-restore">
            <span className="login-restore-icon"><Upload /></span>
            <div>
              <b>Coming back with a backup?</b>
              <span>Open the <b>.salonpulse.json</b> file you downloaded before.</span>
            </div>
            <RestoreBackupButton
              label="Restore"
              className="btn btn-outline btn-sm"
              onRestored={() => navigate('/app')}
            />
          </div>

          <div className="login-trust">
            <span><ShieldCheck /> Encrypted</span>
            <span><Check /> AI-free workspace</span>
            <span><Check /> SOC 2 ready</span>
          </div>
        </div>
      </main>
    </div>
  );
}
