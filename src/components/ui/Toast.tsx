"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, AlertCircle, BellRing } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type Tone = "success" | "error" | "turn";
interface ToastItem {
  id: number;
  tone: Tone;
  text: string;
}

const Ctx = createContext<(text: string, tone?: Tone) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((text: string, tone: Tone = "success") => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs.slice(-2), { id, tone, text }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), tone === "turn" ? 7000 : 4200);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex flex-col items-center gap-2 px-3"
        role="status"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.16 } }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={
                "pointer-events-auto flex max-w-md items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-semibold shadow-lift " +
                (t.tone === "error"
                  ? "bg-surface text-danger ring-1 ring-danger/25"
                  : t.tone === "turn"
                    ? "bg-forest text-white ring-1 ring-gold/60"
                    : "bg-ink text-white")
              }
            >
              {t.tone === "error" ? (
                <AlertCircle className="size-[18px] shrink-0" />
              ) : t.tone === "turn" ? (
                <BellRing className="size-[18px] shrink-0 text-gold" />
              ) : (
                <CheckCircle2 className="size-[18px] shrink-0 text-mint" />
              )}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
