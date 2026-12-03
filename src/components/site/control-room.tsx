import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Lead = { id: string; who: string; what: string };
type Column = { name: string; leads: Lead[] };

const THREAD = [
  {
    from: "customer",
    text: "Hi, how much for a full detail on a 2021 Tahoe? Two dogs, lots of hair.",
  },
  {
    from: "business",
    text: "Thanks for reaching out to Northside! Pet hair is quoted by condition. Could you send a photo of the back seat? I'll send your price right after.",
  },
  { from: "customer", text: "Sent. Saturday morning works best." },
  {
    from: "business",
    text: "You're booked for Saturday at 9:00 AM. We'll text a reminder Friday evening.",
  },
] as const;

const JEN: Lead = { id: "jen", who: "Jen · Tahoe", what: "Full detail, pet hair" };

function columnsFor(stage: number): Column[] {
  const base: Column[] = [
    {
      name: "New",
      leads: [{ id: "maria", who: "Maria · Model Y", what: "Ceramic quote" }],
    },
    {
      name: "In progress",
      leads: [{ id: "dev", who: "Dev · F-150", what: "Quote sent Tue" }],
    },
    { name: "Booked", leads: [{ id: "ali", who: "Ali · Camry", what: "Mon 1:00 PM" }] },
  ];
  // stage: 0 = text arrives, 1-2 = conversation under way, 3 = booked
  const target = base[stage === 0 ? 0 : stage < 3 ? 1 : 2]!;
  const lead = stage === 3 ? { ...JEN, what: "Sat 9:00 AM" } : JEN;
  target.leads = [lead, ...target.leads];
  return base;
}

/**
 * The "Control Room" hero visual: a sample lead board and a text thread that
 * play through one inquiry from first message to booked job. Sample data only.
 */
export function ControlRoom() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (reduced) {
      setShown(THREAD.length);
      return;
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setStarted(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!started || reduced) return;
    const timers = THREAD.map((_, i) => window.setTimeout(() => setShown(i + 1), 700 + i * 1500));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [started, reduced]);

  const stage = Math.max(0, shown - 1);
  const columns = columnsFor(stage);

  return (
    <div
      ref={ref}
      className="relative sm:pb-64 sm:pl-8 lg:pl-10"
      role="img"
      aria-label="Sample product view: a detailing lead board and a text conversation that ends in a booked Saturday appointment."
    >
      <div className="rounded-[1.75rem] bg-ink p-2.5 shadow-[0_24px_55px_-36px_rgba(11,37,69,0.4)] sm:p-3">
        <div className="overflow-hidden rounded-[1.25rem] bg-card" aria-hidden="true">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="size-2 rounded-full bg-accent" />
              <span className="truncate text-sm font-medium">
                Inquiries · Northside Mobile Detailing
              </span>
            </div>
            <span className="shrink-0 rounded-full border border-border px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase">
              Sample data
            </span>
          </div>
          <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
            {columns.map((column, index) => (
              <div
                key={column.name}
                className={`min-h-[11rem] bg-card p-3.5 sm:min-h-[19rem] ${index === 1 ? "hidden sm:block" : ""}`}
              >
                <p className="mb-2.5 font-mono text-[0.62rem] tracking-[0.12em] text-muted-foreground uppercase">
                  {column.name} · {column.leads.length}
                </p>
                <div className="space-y-2">
                  <AnimatePresence initial={false} mode="popLayout">
                    {column.leads.map((lead) => (
                      <motion.div
                        key={lead.id}
                        {...(reduced ? {} : { layoutId: `lead-${lead.id}` })}
                        initial={reduced ? false : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className={`rounded-xl border p-2.5 text-[0.78rem] leading-snug ${lead.id === "jen" ? "border-accent bg-accent/8" : "border-border bg-background"}`}
                      >
                        <span className="block font-medium">{lead.who}</span>
                        <span className="block text-muted-foreground">{lead.what}</span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className="relative mx-auto -mt-6 w-[min(17rem,88%)] rounded-[2.25rem] bg-ink p-2 shadow-[0_24px_55px_-30px_rgba(11,37,69,0.55)] sm:absolute sm:bottom-0 sm:left-0 sm:mt-0 sm:w-[16rem]"
        aria-hidden="true"
      >
        <div className="flex min-h-[21rem] flex-col gap-2 rounded-[1.8rem] bg-card px-3 pt-4 pb-4">
          <p className="pb-1 text-center font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase">
            Text · 8:12 PM
          </p>
          {THREAD.map((message, index) => (
            <motion.p
              key={message.text}
              initial={false}
              animate={index < shown ? { opacity: 1, y: 0 } : { opacity: 0, y: reduced ? 0 : 8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={`max-w-[88%] rounded-2xl px-3 py-2 text-[0.75rem] leading-[1.45] ${message.from === "customer" ? "self-start bg-secondary text-foreground" : "self-end bg-primary text-primary-foreground"}`}
            >
              {message.text}
            </motion.p>
          ))}
        </div>
      </div>
    </div>
  );
}
