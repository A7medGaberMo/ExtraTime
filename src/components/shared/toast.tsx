'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';
import { X, CheckCircle, WarningCircle, Warning, Info } from '@phosphor-icons/react';
import { AppIcon } from '@/components/ui/app-icon';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  timestamp: number;
}

export type ToastArg =
  | string
  | Error
  | {
      title?: string;
      message?: string;
      type?: ToastVariant;
      variant?: ToastVariant;
      data?: unknown;
    }
  | unknown;

export type ToastFn = ((arg: ToastArg, variant?: ToastVariant) => void) & {
  success: (message: ToastArg) => void;
  error: (message: ToastArg) => void;
  warning: (message: ToastArg) => void;
  info: (message: ToastArg) => void;
};

interface ToastContextValue {
  toast: ToastFn;
  dismiss: (id: string) => void;
  toasts: ToastItem[];
  activeToast: ToastItem | null;
  registerHeaderActive: (active: boolean) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Normalizes raw errors or messages into short, direct, clean toast copy
 * without verbose server tracebacks or noisy technical prefixes.
 */
export function cleanToastMessage(raw: unknown): string {
  if (!raw) return 'Done';

  let msg = '';
  if (typeof raw === 'string') {
    msg = raw;
  } else if (raw instanceof Error) {
    msg = raw.message;
  } else if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.data === 'string') {
      msg = obj.data;
    } else if (obj.data && typeof obj.data === 'object' && 'message' in obj.data) {
      msg = String((obj.data as Record<string, unknown>).message);
    } else if (typeof obj.message === 'string') {
      msg = obj.message;
    } else {
      msg = String(raw);
    }
  } else {
    msg = String(raw);
  }

  // Strip Convex and standard error prefixes
  msg = msg
    .replace(/^\[CONVEX[^\]]*\]\s*/i, '')
    .replace(/^Server Error:\s*/i, '')
    .replace(/^ConvexError:\s*/i, '')
    .replace(/^Uncaught Error:\s*/i, '')
    .replace(/^Error:\s*/i, '')
    .trim();

  // Known string mappings to short, direct phrases
  const lower = msg.toLowerCase();
  if (
    lower.includes('room not found') ||
    lower.includes('check the code') ||
    lower.includes('check the room code')
  ) {
    return msg.includes('الغرفة') ? 'الغرفة غير موجودة' : 'Room not found';
  }
  if (lower.includes('already in progress') || lower.includes('already begun')) {
    return msg.includes('الغرفة') ? 'الغرفة بدأت بالفعل' : 'Room already in progress';
  }
  if (lower.includes('room is full') || lower.includes('room is already full')) {
    return msg.includes('الغرفة') ? 'الغرفة ممتلئة' : 'Room is full';
  }
  if (lower.includes('matchmaking failed')) {
    return msg.includes('فشل') ? 'فشل البحث عن ماتش' : 'Matchmaking failed';
  }
  if (lower.includes('could not leave match') || lower.includes('failed to forfeit')) {
    return msg.includes('تعذر') ? 'تعذر المغادرة' : 'Could not leave match';
  }
  if (lower.includes('not authorized')) {
    return msg.includes('غير مصرح') ? 'غير مصرح لك' : 'Not authorized';
  }
  if (lower.includes('it is not your turn') || lower.includes('not your turn')) {
    return msg.includes('دور') ? 'ليس دورك الآن' : 'Not your turn';
  }
  if (lower.includes('waiting for opponent')) {
    return msg.includes('المنافس') ? 'في انتظار المنافس' : 'Waiting for opponent';
  }
  if (lower.includes('duplicate answer keys detected')) {
    return msg.includes('إجابات') ? 'إجابات مكررة' : 'Duplicate answers detected';
  }
  if (lower.includes('exactly 5 items must be ranked')) {
    return msg.includes('رتب') ? 'يجب ترتيب 5 عناصر' : 'Must rank all 5 items';
  }

  // Keep message short and direct
  if (msg.length > 70) {
    return msg.slice(0, 67) + '…';
  }
  return msg;
}

export const variantStyles: Record<ToastVariant, string> = {
  success:
    'bg-surface/92 border-success/35 text-success shadow-[var(--et-shadow-elev-2),0_0_16px_var(--et-success-glow)]',
  error:
    'bg-surface/92 border-danger/40 text-danger shadow-[var(--et-shadow-elev-2),0_0_16px_var(--et-danger-glow)]',
  warning:
    'bg-surface/92 border-warning/35 text-warning shadow-[var(--et-shadow-elev-2),0_0_16px_var(--et-warning-glow)]',
  info:
    'bg-surface/92 border-white/18 text-foreground shadow-[var(--et-shadow-elev-2)]',
};

export const variantIcons: Record<ToastVariant, ReactNode> = {
  success: (
    <span className="w-6 h-6 rounded-lg bg-success/15 border border-success/30 flex items-center justify-center shrink-0">
      <AppIcon
        icon={CheckCircle}
        size={14}
        weight="fill"
        className="text-success"
      />
    </span>
  ),
  error: (
    <span className="w-6 h-6 rounded-lg bg-danger/15 border border-danger/30 flex items-center justify-center shrink-0">
      <AppIcon
        icon={WarningCircle}
        size={14}
        weight="fill"
        className="text-danger"
      />
    </span>
  ),
  warning: (
    <span className="w-6 h-6 rounded-lg bg-warning/15 border border-warning/30 flex items-center justify-center shrink-0">
      <AppIcon
        icon={Warning}
        size={14}
        weight="fill"
        className="text-warning"
      />
    </span>
  ),
  info: (
    <span className="w-6 h-6 rounded-lg bg-game-accent/15 border border-game-accent/30 flex items-center justify-center shrink-0">
      <AppIcon
        icon={Info}
        size={14}
        weight="fill"
        className="text-game-accent"
      />
    </span>
  ),
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isHeaderActive, setIsHeaderActive] = useState(false);
  const activeTimersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const registerHeaderActive = useCallback((active: boolean) => {
    setIsHeaderActive(active);
  }, []);

  const dismiss = useCallback((id: string) => {
    const timer = activeTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      activeTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toastBase = useCallback(
    (arg: ToastArg, variant: ToastVariant = 'info') => {
      let finalVariant = variant;
      let rawMsg = '';

      if (typeof arg === 'string') {
        rawMsg = arg;
      } else if (arg instanceof Error) {
        rawMsg = arg.message;
        finalVariant = 'error';
      } else if (arg && typeof arg === 'object') {
        const obj = arg as Record<string, unknown>;
        finalVariant =
          (obj.variant as ToastVariant) || (obj.type as ToastVariant) || variant;
        if (typeof obj.data === 'string') {
          rawMsg = obj.data;
        } else if (obj.data && typeof obj.data === 'object' && 'message' in obj.data) {
          rawMsg = String((obj.data as Record<string, unknown>).message);
        } else if (typeof obj.message === 'string') {
          const title = obj.title ? `${obj.title}: ` : '';
          rawMsg = `${title}${obj.message}`;
        } else {
          rawMsg = String(arg);
        }
      }

      const finalMsg = cleanToastMessage(rawMsg);
      if (!finalMsg) return;

      const now = Date.now();

      setToasts((prev) => {
        // ── Deduplication: Check if toast with same message is already visible ──
        const existingIndex = prev.findIndex((t) => t.message === finalMsg);
        if (existingIndex !== -1) {
          const existing = prev[existingIndex];
          // Reset auto-dismiss timer for the existing toast
          const oldTimer = activeTimersRef.current.get(existing.id);
          if (oldTimer) clearTimeout(oldTimer);

          const newTimer = setTimeout(() => dismiss(existing.id), 3500);
          activeTimersRef.current.set(existing.id, newTimer);

          // Return unchanged or refreshed timestamp
          return prev.map((t, idx) =>
            idx === existingIndex ? { ...t, timestamp: now } : t,
          );
        }

        // New unique toast
        const id = Math.random().toString(36).slice(2, 9);
        const newTimer = setTimeout(() => dismiss(id), 3500);
        activeTimersRef.current.set(id, newTimer);

        // Keep maximum 2 toasts visible at once to avoid screen clutter
        const next = [...prev.slice(-1), { id, message: finalMsg, variant: finalVariant, timestamp: now }];
        return next;
      });
    },
    [dismiss],
  );

  const toast = useMemo<ToastFn>(() => {
    return Object.assign(
      (arg: ToastArg, variant?: ToastVariant) => toastBase(arg, variant),
      {
        success: (msg: ToastArg) => toastBase(msg, 'success'),
        error: (msg: ToastArg) => toastBase(msg, 'error'),
        warning: (msg: ToastArg) => toastBase(msg, 'warning'),
        info: (msg: ToastArg) => toastBase(msg, 'info'),
      },
    );
  }, [toastBase]);

  const activeToast = toasts.length > 0 ? toasts[toasts.length - 1] : null;

  return (
    <ToastContext.Provider
      value={{
        toast,
        dismiss,
        toasts,
        activeToast,
        registerHeaderActive,
      }}
    >
      {children}

      {/* ── Standalone Top-Center Toast Pill (Always on mobile when header is active; everywhere when header is hidden) ── */}
      {toasts.length > 0 && (
        <div
          className={cn(
            'fixed inset-x-0 z-[100] flex flex-col items-center pointer-events-none select-none px-3 gap-1.5',
            isHeaderActive
              ? 'sm:hidden top-[calc(max(0.5rem,env(safe-area-inset-top,0.5rem))+3.75rem)]'
              : 'top-[calc(env(safe-area-inset-top,0px)+4.25rem)]',
          )}
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              role={t.variant === 'error' ? 'alert' : 'status'}
              aria-live={t.variant === 'error' ? 'assertive' : 'polite'}
              className={cn(
                'pointer-events-auto animate-slide-down flex w-full max-w-sm sm:max-w-md items-center gap-2.5 rounded-2xl border px-3 py-2.5 sm:py-2 bg-surface/95 backdrop-blur-2xl shadow-[var(--et-shadow-elev-2)] transition-all',
                variantStyles[t.variant],
              )}
            >
              {variantIcons[t.variant]}
              <p
                dir="auto"
                className="min-w-0 flex-1 line-clamp-3 break-words text-[13px] sm:text-xs leading-snug font-bold text-foreground"
              >
                {t.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="text-foreground/70 hover:text-foreground shrink-0 flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer"
                aria-label="Dismiss toast"
              >
                <AppIcon icon={X} size={14} weight="bold" />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
