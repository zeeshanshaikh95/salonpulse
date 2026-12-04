import {
  useEffect,
  useId,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { X, Check, AlertTriangle, Info, Star } from 'lucide-react';
import { useSalon } from '../store';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`pulse-logo${light ? ' light' : ''}`} aria-label="SalonPulse">
      <span className="pulse-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path
            d="M3 17h5l2.2-6 3.9 13 3.7-17 3.6 14 2.1-4h5.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="pulse-word">
        Salon<span>Pulse</span>
      </span>
    </span>
  );
}

export function Avatar({
  name,
  color,
  size = 'md',
}: {
  name: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const text = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const style = color
    ? ({
        background: `color-mix(in srgb, ${color} 16%, white)`,
        color,
      } as CSSProperties)
    : undefined;
  return (
    <span className={`avatar${size === 'md' ? '' : ` ${size}`}`} style={style} aria-hidden="true">
      {text}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    confirmed: 'badge-blue',
    'checked-in': 'badge-gold',
    'in-service': 'badge-plum',
    completed: 'badge-teal',
    cancelled: 'badge',
    'no-show': 'badge-coral',
    Active: 'badge-teal',
    Draft: 'badge',
    Scheduled: 'badge-blue',
    Paused: 'badge-gold',
    Completed: 'badge-teal',
    Redeemed: 'badge',
    Expired: 'badge-coral',
    Waiting: 'badge-gold',
    'Ready to pay': 'badge-coral',
    'on-floor': 'badge-teal',
    break: 'badge-gold',
    off: 'badge',
    low: 'badge-coral',
    normal: 'badge-blue',
    high: 'badge-coral',
  };
  const label = status.replace(/-/g, ' ');
  return <span className={`badge ${map[status] ?? 'badge'}`}>{label}</span>;
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" title={`${rating} out of 5`}>
      <Star size={12} fill="currentColor" />
      {rating.toFixed(1)}
    </span>
  );
}

export function Progress({
  value,
  color = 'var(--coral)',
  height = 6,
  label,
}: {
  value: number;
  color?: string;
  height?: number;
  label?: string;
}) {
  return (
    <div className="progress-wrap">
      {label && <span className="progress-label">{label}</span>}
      <div className="progress" style={{ height }}>
        <span style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
      </div>
    </div>
  );
}

export function Modal({
  title,
  description,
  onClose,
  children,
  footer,
  wide,
  narrow,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  narrow?: boolean;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`modal${wide ? ' wide' : ''}${narrow ? ' narrow' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog" type="button">
            <X />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Drawer({
  title,
  subtitle,
  onClose,
  children,
  wide,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  actions?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} role="presentation" />
      <aside className={`drawer${wide ? ' wide' : ''}`} role="dialog" aria-modal="true">
        <div className="drawer-head">
          <div>
            <h2 className="drawer-title">{title}</h2>
            {subtitle && <div className="drawer-subtitle">{subtitle}</div>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close panel" type="button">
            <X />
          </button>
        </div>
        <div className="drawer-body">{children}</div>
        {actions && <div className="drawer-actions">{actions}</div>}
      </aside>
    </>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast } = useSalon();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.tone}`}>
          {toast.tone === 'success' && <Check />}
          {toast.tone === 'warn' && <AlertTriangle />}
          {toast.tone === 'error' && <AlertTriangle />}
          {toast.tone === 'info' && <Info />}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss"
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <div className="page-eyebrow">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-desc">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function Sparkline({
  values,
  color = 'var(--coral)',
  width = 110,
  height = 34,
  fill = false,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  fill?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - 3 - ((value - min) / span) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const area = `0,${height} ${points} ${width},${height}`;
  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <polygon points={area} fill={`url(#spark-${id})`} />}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AreaChart({
  data,
  height = 200,
  color = 'var(--coral)',
  showLabels = true,
  valuePrefix = '',
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  showLabels?: boolean;
  valuePrefix?: string;
}) {
  const id = useId().replace(/:/g, '');
  const width = 640;
  const padX = 8;
  const padTop = 14;
  const padBottom = showLabels ? 28 : 8;
  const max = Math.max(...data.map((d) => d.value)) * 1.12;
  const min = 0;
  const innerH = height - padTop - padBottom;
  const innerW = width - padX * 2;
  const points = data.map((item, index) => {
    const x = padX + (index / Math.max(1, data.length - 1)) * innerW;
    const y = padTop + innerH - ((item.value - min) / (max - min || 1)) * innerH;
    return { ...item, x, y };
  });
  const line = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${padX},${padTop + innerH} ${line} ${width - padX},${padTop + innerH}`;
  return (
    <div className="area-chart">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((fraction) => (
          <line
            key={fraction}
            x1={padX}
            x2={width - padX}
            y1={padTop + innerH * fraction}
            y2={padTop + innerH * fraction}
            stroke="rgba(20,17,15,0.07)"
            strokeDasharray="3 5"
          />
        ))}
        <polygon points={area} fill={`url(#area-${id})`} />
        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {points.map((point) => (
          <circle
            key={point.label}
            cx={point.x}
            cy={point.y}
            r="3"
            fill="var(--paper)"
            stroke={color}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {showLabels && (
        <div className="area-labels">
          {data.map((item) => (
            <span key={item.label}>{item.label}</span>
          ))}
        </div>
      )}
      {!showLabels && <span className="sr-only">{valuePrefix}</span>}
    </div>
  );
}

export function Donut({
  segments,
  center,
  sub,
  size = 144,
}: {
  segments: { label: string; value: number; color: string }[];
  center: string;
  sub?: string;
  size?: number;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  let cursor = 0;
  const stops = segments
    .map((segment) => {
      const start = (cursor / total) * 100;
      cursor += segment.value;
      const end = (cursor / total) * 100;
      return `${segment.color} ${start}% ${end}%`;
    })
    .join(', ');
  return (
    <div className="donut-wrap">
      <div
        className="donut"
        style={{ background: `conic-gradient(${stops})`, width: size, height: size }}
      >
        <div className="donut-center">
          <strong>{center}</strong>
          {sub && <span>{sub}</span>}
        </div>
      </div>
      <ul className="donut-legend">
        {segments.map((segment) => (
          <li key={segment.label}>
            <span className="dot" style={{ background: segment.color }} />
            <span>{segment.label}</span>
            <b>{Math.round((segment.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MiniBars({
  values,
  color = 'var(--ink)',
  height = 52,
}: {
  values: number[];
  color?: string;
  height?: number;
}) {
  const max = Math.max(...values);
  return (
    <div className="mini-bars" style={{ height }} aria-hidden="true">
      {values.map((value, index) => (
        <span
          key={index}
          style={{
            height: `${Math.max(8, (value / max) * 100)}%`,
            background: color,
            opacity: index === values.length - 1 ? 1 : 0.32,
          }}
        />
      ))}
    </div>
  );
}

export function SectionTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={active === tab.id ? 'active' : ''}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search',
  className = '',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`search-field ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  color,
}: {
  checked: boolean;
  onChange: () => void;
  label?: string;
  color?: 'coral';
}) {
  return (
    <span className="switch-row">
      {label && <span>{label}</span>}
      <button
        type="button"
        className={`toggle${color === 'coral' ? ' coral' : ''}`}
        aria-pressed={checked}
        aria-label={label ?? 'Toggle'}
        onClick={onChange}
      />
    </span>
  );
}
