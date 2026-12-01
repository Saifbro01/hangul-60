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
            className="toast-in glass-strong flex items-start gap-3 rounded-2xl px-4 py-3 text-sm text-slate-100 shadow-2xl"
          >
            {t.kind === 'success' && <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" />}
            {t.kind === 'error' && <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-400" />}
            {t.kind === 'info' && <Info size={18} className="mt-0.5 shrink-0 text-electric" />}
            <span>{t.message}</span>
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
    <div className={`glass relative rounded-2xl p-5 ${interactive ? 'glass-hover' : ''} ${className}`}>
      {children}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-gradient-to-r from-accent to-electric text-white shadow-lg shadow-accent/20 hover:brightness-110 hover:shadow-accent/30',
    secondary: 'glass text-slate-100 hover:bg-white/10',
    ghost: 'text-slate-300 hover:bg-white/10',
    danger: 'bg-red-500/90 text-white hover:bg-red-500',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${styles[variant]} ${className}`}
    />
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex justify-between text-xs text-slate-400">
          <span>{label}</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="progress-shine h-full rounded-full bg-gradient-to-r from-accent to-electric transition-[width] duration-700 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`shimmer rounded-xl bg-white/5 ${className}`} aria-hidden="true" />;
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="glass-subtle rounded-2xl border-dashed p-8 text-center">
      <p className="font-semibold text-slate-200">{title}</p>
      <p className="mt-1 text-sm text-slate-400">{text}</p>
    </div>
  );
}

export function Tag({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'success' | 'muted' }) {
  const tones = {
    accent: 'bg-accent/15 text-violet-300 border-accent/30',
    success: 'bg-success/15 text-green-300 border-success/30',
    muted: 'bg-white/5 text-slate-400 border-white/10',
  };
  return <span className={`badge-pop inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
