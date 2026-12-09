import { createContext, useCallback, useContext, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

/* ---------- Toasts ---------- */
type ToastKind = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}
interface ToastValue {
  show: (message: string, kind?: ToastKind) => void;
}
const ToastContext = createContext<ToastValue | null>(null);
let nextToastId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = nextToastId++;
    setItems((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-24 left-4 right-4 z-[60] flex flex-col gap-2 md:bottom-6 md:left-auto md:right-6 md:w-96"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="toast-in glass-strong panel-sheen flex items-start gap-3 rounded-2xl px-4 py-3.5 text-sm text-ivory shadow-2xl"
          >
            {t.kind === 'success' && <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-jade" />}
            {t.kind === 'error' && <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-400" />}
            {t.kind === 'info' && <Info size={18} className="mt-0.5 shrink-0 text-accent" />}
            <span className="leading-relaxed">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

/* ---------- Primitives ---------- */
export function Card({ children, className = '', hover = false }: { children: ReactNode; className?: string; hover?: boolean }) {
  const interactive = hover || className.includes('interactive');
  return (
    <div className={`glass panel-sheen relative rounded-3xl p-5 ${interactive ? 'glass-hover' : ''} ${className}`}>
      {children}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary:
      'bg-[linear-gradient(135deg,#f6e6bd_0%,#d9b878_52%,#c19a5c_100%)] text-[#191307] shadow-[0_14px_34px_-16px_rgba(217,184,120,.75),inset_0_1px_0_rgba(255,255,255,.55)] hover:-translate-y-0.5 hover:brightness-[1.04] hover:shadow-[0_20px_44px_-16px_rgba(217,184,120,.8)]',
    secondary:
      'border border-[rgba(233,206,160,.22)] bg-white/[.035] text-ivory hover:-translate-y-0.5 hover:border-[rgba(233,206,160,.42)] hover:bg-white/[.07]',
    ghost: 'text-[#b9b3a6] hover:bg-white/[.06] hover:text-ivory',
    danger: 'bg-red-500/90 text-white shadow-lg shadow-red-500/20 hover:bg-red-500',
  };
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold tracking-[.01em] transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div>
      {label && (
        <div className="mb-2 flex justify-between text-[11px] font-semibold uppercase tracking-[.16em] text-[#9d978a]">
          <span>{label}</span>
          <span className="text-[#d9b878]">{Math.round(clamped)}%</span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[.07]">
        <div
          className="progress-shine h-full rounded-full bg-[linear-gradient(90deg,#b98f52,#e8cfa2_60%,#f6e8c8)] shadow-[0_0_14px_rgba(217,184,120,.55)] transition-[width] duration-700 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`shimmer rounded-2xl bg-white/5 ${className}`} aria-hidden="true" />;
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[rgba(233,206,160,.14)] bg-white/[.02] p-8 text-center">
      <p className="font-display text-base font-semibold text-[#e9e2d5]">{title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-[#938d81]">{text}</p>
    </div>
  );
}

export function Tag({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'success' | 'muted' }) {
  const tones = {
    accent: 'bg-accent/[.09] text-[#e8cfa2] border-accent/30',
    success: 'bg-jade/[.10] text-[#b3d7c9] border-jade/30',
    muted: 'bg-white/[.04] text-[#9d978a] border-white/10',
  };
  return (
    <span
      className={`badge-pop inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.14em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
