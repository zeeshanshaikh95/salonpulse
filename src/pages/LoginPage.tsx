import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Store,
  Upload,
  UserRound,
} from 'lucide-react';
import { Logo } from '../components/ui';
import { RestoreBackupButton } from '../components/WorkspaceBackup';
import { useSalon } from '../store';
import { useAuth } from '../auth/AuthProvider';

export function LoginPage({ initialMode = 'signin' }: { initialMode?: 'signin' | 'signup' }) {
  const navigate = useNavigate();
  const { toast } = useSalon();
  const auth = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState(auth.apiEnabled ? '' : 'jordan@gildedroom.com');
  const [password, setPassword] = useState(auth.apiEnabled ? '' : 'salonpulse');
  const [name, setName] = useState('');
  const [salonName, setSalonName] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const changeMode = (next: 'signin' | 'signup') => {
    setMode(next);
    setError(null);
    navigate(next === 'signup' ? '/signup' : '/login', { replace: true });
  };

  const enterDemo = () => {
    auth.enterDemo();
    toast('Demo workspace opened. Everything is safe to explore.');
    navigate('/app');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);

    if (!auth.apiEnabled) {
      enterDemo();
      return;
    }

    setBusy(true);
    try {
      const user =
        mode === 'signup'
          ? await auth.signUp({ salonName, name, email, password })
          : await auth.signIn(email, password);
      toast(mode === 'signup' ? 'Your salon workspace is ready.' : 'Welcome back to SalonPulse.');
      navigate(user.role === 'client' ? '/portal' : '/app');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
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
        <div className={`login-card${auth.apiEnabled ? '' : ' api-off'}`}>
          <Link to="/" className="login-back"><ArrowLeft /> Back to site</Link>
          <span className="eyebrow">
            {!auth.apiEnabled ? 'Live demo' : mode === 'signin' ? 'Welcome back' : 'A fresh start'}
          </span>
          <h2 className="display">
            {!auth.apiEnabled
              ? 'See SalonPulse in action.'
              : mode === 'signin'
                ? 'Sign in to your workspace.'
                : 'Create your salon workspace.'}
          </h2>
          <p className="login-sub">
            {!auth.apiEnabled
              ? 'Open the demo below. Everything works and nothing is shared.'
              : mode === 'signin'
                ? 'Good to see you. Your day is waiting.'
                : 'One account for you. Invite your team once you are in.'}
          </p>

          <div className="login-demo">
            <div>
              <span className="badge badge-lime">Demo</span>
              <b>{auth.apiEnabled ? 'Just looking around?' : 'Explore the full product'}</b>
              <em>No signup. No card. Everything is interactive.</em>
            </div>
            <button className="btn btn-ink btn-sm" type="button" onClick={enterDemo}>
              {auth.apiEnabled ? 'Enter demo' : 'Open demo'} <ArrowRight />
            </button>
          </div>

          {!auth.apiEnabled && (
            <div className="login-demo-only-note">
              Real owner, manager, stylist and client accounts are ready in the cloud version.
              Connect the API to enable them.
            </div>
          )}

          <div className="login-mode-tabs" role="tablist">
            <button
              type="button"
              className={mode === 'signin' ? 'active' : ''}
              onClick={() => changeMode('signin')}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => changeMode('signup')}
            >
              Create a salon
            </button>
          </div>

          <form className="login-form" onSubmit={submit}>
            {mode === 'signup' && (
              <>
                <div className="field">
                  <label htmlFor="login-salon">Salon name</label>
                  <div className="login-input-wrap">
                    <Store />
                    <input
                      id="login-salon"
                      className="input"
                      value={salonName}
                      onChange={(event) => setSalonName(event.target.value)}
                      placeholder="The Gilded Room"
                      required
                      minLength={2}
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="login-name">Your name</label>
                  <div className="login-input-wrap">
                    <UserRound />
                    <input
                      id="login-name"
                      className="input"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Jordan Lee"
                      required
                      minLength={2}
                    />
                  </div>
                </div>
              </>
            )}
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <div className="login-input-wrap">
                <Mail />
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@salon.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <Lock />
                <input
                  id="login-password"
                  className="input"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === 'signup' ? 'At least 10 characters' : 'Your password'}
                  required
                  minLength={mode === 'signup' ? 10 : 1}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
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
              <button
                type="button"
                className="text-button"
                onClick={() => toast('Ask your salon owner or our support team to reset your password.', 'info')}
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <AlertTriangle />
                <span>{error}</span>
              </div>
            )}

            <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
              {busy
                ? 'One moment…'
                : mode === 'signup'
                  ? 'Create my salon'
                  : 'Sign in'}{' '}
              {!busy && <ArrowRight />}
            </button>
          </form>

          <p className="login-signup">
            {mode === 'signin' ? (
              <>New to SalonPulse? <button type="button" onClick={() => changeMode('signup')}>Create a salon</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => changeMode('signin')}>Sign in</button></>
            )}
          </p>

          {!auth.apiEnabled && (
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
          )}

          <div className="login-trust">
            <span><ShieldCheck /> Secure sign-in</span>
            <span><Check /> Role-based access</span>
            <span><Check /> Hashed passwords</span>
          </div>
        </div>
      </main>
    </div>
  );
}
