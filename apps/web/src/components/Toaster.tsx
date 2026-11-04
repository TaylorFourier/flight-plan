import { AnimatePresence, motion } from "framer-motion";
import { useToasts } from "../store/toast";
import { cn } from "../lib/ui";

export function Toaster() {
  const items = useToasts((s) => s.items);
  return (
    <div className="pointer-events-none fixed inset-x-0 z-50 flex flex-col items-center gap-2 px-4" style={{ bottom: "calc(24px + env(safe-area-inset-bottom))" }} role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={cn(
              "max-w-full rounded-full px-5 py-2.5 text-center text-sm shadow-lift",
              t.tone === "error" ? "bg-job text-white" : t.tone === "stamp" ? "bg-route text-white" : "bg-ink text-panel",
            )}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
