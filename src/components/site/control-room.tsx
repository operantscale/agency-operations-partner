import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Lead = { id: string; who: string; what: string };
type Message = { id: string; from: "customer" | "business" | "system"; text: string; at: number };

const STEPS = ["Respond", "Answer", "Qualify", "Follow up", "Book"] as const;
const LAST_TICK = STEPS.length; // ticks 1..5 light the five steps
const TICK_MS = 1900;
const HOLD_MS = 4200;

// Each message appears once the loop reaches its tick.
const MESSAGES: Message[] = [
  { id: "m1", from: "system", text: "Missed call · 8:12 PM", at: 0 },
  {
    id: "m2",
    from: "business",
    text: "Sorry we missed you! What vehicle and service are you looking for?",
    at: 1,
  },
  { id: "m3", from: "customer", text: "Full detail on a 2021 Tahoe. Do you need water?", at: 2 },
  {
    id: "m4",
    from: "business",
    text: "We bring water, just need an outlet. Could you send a photo of the back seat?",
    at: 2,
  },
  { id: "m5", from: "customer", text: "Here you go. Two dogs, lots of hair.", at: 3 },
  { id: "m6", from: "system", text: "Next day · 10:00 AM", at: 4 },
  { id: "m7", from: "business", text: "Your quote is ready. Want Saturday at 9:00?", at: 4 },
  { id: "m8", from: "customer", text: "Yes please!", at: 5 },
  {
    id: "m9",
    from: "business",
    text: "You're booked for Saturday at 9:00 AM. Reminder Friday evening.",
    at: 5,
  },
];

function columnsFor(tick: number) {
  const jen: Lead = {
    id: "jen",
    who: "Jen · Tahoe",
    what: tick >= LAST_TICK ? "Sat 9:00 AM" : tick >= 3 ? "Full detail, pet hair" : "Missed call",
  };
  const columns: Array<{ name: string; leads: Lead[] }> = [
    { name: "New", leads: [{ id: "maria", who: "Maria · Model Y", what: "Ceramic quote" }] },
    { name: "In progress", leads: [{ id: "dev", who: "Dev · F-150", what: "Quote sent Tue" }] },
    { name: "Booked", leads: [{ id: "ali", who: "Ali · Camry", what: "Mon 1:00 PM" }] },
  ];
  const column = tick <= 1 ? 0 : tick < LAST_TICK ? 1 : 2;
  columns[column]!.leads.unshift(jen);
  return columns;
}

/**
 * The hero's signature moment: one sample inquiry plays through all five
 * steps in a loop. The step path, the text thread and the lead board move
 * together. With reduced motion, the finished state is shown and held.
 */
export function ControlRoom() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);
  const [visible, setVisible] = useState(false);

  // Pointer tilt: a response to the visitor's own movement, kept very small.
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 120, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 120, damping: 18 });

  useEffect(() => {
    if (reduced) {
      setTick(LAST_TICK);
      return;
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (reduced || !visible) return;
    const delay = tick === 0 ? 900 : tick >= LAST_TICK ? HOLD_MS : TICK_MS;
    const timer = window.setTimeout(() => setTick((t) => (t >= LAST_TICK ? 0 : t + 1)), delay);
    return () => window.clearTimeout(timer);
  }, [tick, visible, reduced]);

  const shown = MESSAGES.filter((m) => m.at <= tick).slice(-5);
  const columns = columnsFor(tick);
  const progress = Math.max(0, tick - 1) / (STEPS.length - 1);

  return (
    <div
      ref={ref}
      className="relative [perspective:1400px] sm:pb-64 sm:pl-8 lg:pl-10"
      onPointerMove={(event) => {
        if (reduced || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        ry.set(((event.clientX - box.left) / box.width - 0.5) * 5);
        rx.set(-((event.clientY - box.top) / box.height - 0.5) * 4);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      role="img"
      aria-label="Sample product view: one inquiry moves through respond, answer, qualify, follow up and book, ending as a booked Saturday appointment."
    >
      <motion.div style={{ rotateX, rotateY }} className="[transform-style:preserve-3d]">
        <div className="rounded-[1.75rem] bg-ink p-2.5 shadow-[0_30px_70px_-40px_rgba(11,37,69,0.55)] sm:p-3">
          <div className="overflow-hidden rounded-[1.25rem] bg-card" aria-hidden="true">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="relative flex size-2">
                  {!reduced && (
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                  )}
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                <span className="truncate text-sm font-medium">
                  Inquiries · Northside Mobile Detailing
                </span>
              </div>
              <span className="shrink-0 rounded-full border border-border px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase">
                Sample data
              </span>
            </div>

            {/* The five-step path: the same path the whole page is built around */}
            <div className="relative border-b border-border px-4 pt-4 pb-3 sm:px-5">
              <div className="absolute top-[1.35rem] right-6 left-6 h-px bg-border sm:right-7 sm:left-7" />
              <motion.div
                className="absolute top-[1.3rem] left-6 h-[2px] origin-left rounded-full bg-primary sm:left-7"
                style={{ width: "calc(100% - 3.5rem)" }}
                initial={false}
                animate={{ scaleX: tick === 0 ? 0 : progress }}
                transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
              <ol className="relative grid grid-cols-5">
                {STEPS.map((step, index) => {
                  const state = tick - 1 > index ? "done" : tick - 1 === index ? "current" : "next";
                  return (
                    <li key={step} className="flex flex-col items-center gap-1.5 text-center">
                      <motion.span
                        className={`relative block size-3 rounded-full border-[1.5px] ${state === "current" ? "border-accent bg-accent" : state === "done" ? "border-primary bg-primary" : "border-[color-mix(in_oklab,var(--muted-foreground)_70%,var(--border))] bg-card"}`}
                        initial={false}
                        animate={
                          state === "current" && !reduced ? { scale: [1, 1.35, 1] } : { scale: 1 }
                        }
                        transition={{ duration: 0.6 }}
                      >
                        {state === "current" && (
                          <span className="absolute -inset-1.5 rounded-full bg-accent/15" />
                        )}
                      </motion.span>
                      <span
                        className={`text-[0.62rem] leading-tight font-medium transition-colors duration-300 sm:text-[0.68rem] ${state === "next" ? "text-muted-foreground" : "text-foreground"}`}
                      >
                        {step}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
              {columns.map((column, index) => (
                <div
                  key={column.name}
                  className={`min-h-[10rem] bg-card p-3.5 sm:min-h-[15.5rem] ${index === 1 ? "hidden sm:block" : ""}`}
                >
                  <p className="mb-2.5 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase">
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
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          className={`rounded-xl border p-2.5 text-[0.78rem] leading-snug transition-colors duration-500 ${lead.id === "jen" ? (tick >= LAST_TICK ? "border-primary bg-primary text-primary-foreground" : "border-accent bg-accent/8") : "border-border bg-background"}`}
                        >
                          <span className="block font-medium">{lead.who}</span>
                          <span
                            className={`block ${lead.id === "jen" && tick >= LAST_TICK ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                          >
                            {lead.what}
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating events that follow the loop */}
      <AnimatePresence>
        {tick >= 1 && tick < 3 && (
          <motion.div
            key="recovered"
            initial={reduced ? false : { opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -top-7 right-4 z-10 hidden items-center gap-3 rounded-2xl border border-border bg-card/95 py-2.5 pr-4 pl-2.5 shadow-[0_24px_50px_-28px_rgba(11,37,69,0.5)] backdrop-blur sm:flex"
            aria-hidden="true"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-accent/10 text-accent">
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
              </svg>
            </span>
            <span className="text-xs leading-tight">
              <span className="block font-medium text-foreground">Missed call recovered</span>
              <span className="block text-muted-foreground">Text sent automatically</span>
            </span>
          </motion.div>
        )}
        {tick >= LAST_TICK && (
          <motion.div
            key="booked"
            initial={reduced ? false : { opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="absolute right-0 bottom-24 z-10 hidden w-[15.5rem] rounded-2xl border border-border bg-card p-4 shadow-[0_30px_60px_-30px_rgba(11,37,69,0.55)] sm:block lg:-right-4"
            aria-hidden="true"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <svg
                  viewBox="0 0 24 24"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <span className="text-sm font-medium">New booking</span>
              <span className="ml-auto font-mono text-[0.6rem] tracking-[0.1em] text-muted-foreground uppercase">
                Now
              </span>
            </div>
            <p className="mt-3 text-sm text-foreground">Jen · 2021 Tahoe</p>
            <p className="text-xs text-muted-foreground">Full detail + pet hair · Sat 9:00 AM</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
              <motion.div
                className="h-full origin-left rounded-full bg-accent"
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: HOLD_MS / 1000, ease: "linear" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        style={{ rotateX, rotateY, translateZ: 40 }}
        className="relative mx-auto -mt-6 w-[min(17rem,88%)] rounded-[2.25rem] bg-ink p-2 shadow-[0_30px_60px_-30px_rgba(11,37,69,0.6)] sm:absolute sm:bottom-0 sm:left-0 sm:mt-0 sm:w-[16.5rem]"
        aria-hidden="true"
      >
        <div className="flex h-[22rem] flex-col justify-end gap-2 overflow-hidden rounded-[1.8rem] bg-card px-3 pt-4 pb-4">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((message) =>
              message.from === "system" ? (
                <motion.p
                  key={message.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="self-center py-0.5 font-mono text-[0.58rem] tracking-[0.1em] text-muted-foreground uppercase"
                >
                  {message.text}
                </motion.p>
              ) : (
                <motion.p
                  key={message.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`max-w-[88%] rounded-2xl px-3 py-2 text-[0.75rem] leading-[1.45] ${message.from === "customer" ? "self-start bg-secondary text-foreground" : "self-end bg-primary text-primary-foreground"}`}
                >
                  {message.text}
                </motion.p>
              ),
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
