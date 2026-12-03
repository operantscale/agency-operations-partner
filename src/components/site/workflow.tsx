import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

export const WORKFLOW_STEPS = [
  {
    title: "Respond",
    summary: "Every new inquiry gets a reply within moments.",
    body: "Missed calls, texts, website forms and DMs get a reply by text or email right away, day or night, so a customer never waits until morning to hear back.",
    example: [
      ["Missed call", "7:48 PM"],
      ["Text sent", "7:48 PM"],
      ["Message", "“Sorry we missed you. What vehicle and service are you looking for?”"],
    ],
  },
  {
    title: "Answer",
    summary: "The usual questions, answered with your rules.",
    body: "Packages, pricing rules, service area, water and power, prep. Anything outside the rules you approved is handed to you instead of guessed.",
    example: [
      ["Question", "“Do you need water and power?”"],
      ["Answer", "“We bring water. We need an outdoor outlet within 50 feet.”"],
      ["Owner needed", "No"],
    ],
  },
  {
    title: "Qualify",
    summary: "Quote from facts, not back-and-forth.",
    body: "The system collects the vehicle, size, condition, service and location, and asks for a photo when the job needs one.",
    example: [
      ["Vehicle", "2021 Tahoe, full-size SUV"],
      ["Condition", "Heavy pet hair"],
      ["Service", "Full detail, driveway, 75204"],
    ],
  },
  {
    title: "Follow up",
    summary: "Quiet leads get a polite nudge.",
    body: "If someone doesn't book, follow-ups go out on a schedule you approve. They stop the moment the customer replies.",
    example: [
      ["Day 1", "Quote sent"],
      ["Day 2", "“Any questions on the quote?”"],
      ["Day 5", "Customer replied. Sequence stopped."],
    ],
  },
  {
    title: "Book",
    summary: "Confirmed jobs land on your calendar.",
    body: "Customers pick an open slot that fits your calendar and the job's length. Confirmations and reminders go out on their own.",
    example: [
      ["Booked", "Sat 9:00 AM, 4-hour block"],
      ["Confirmation", "Sent"],
      ["Reminder", "Fri 6:00 PM"],
    ],
  },
] as const;

/** Interactive five-step walkthrough of the system, shown on an ink band. */
export function Workflow() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(!reduced);
  const ref = useRef<HTMLDivElement>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!auto || reduced) return;
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (entry?.isIntersecting) {
          timer = window.setInterval(() => {
            setActive((current) => {
              if (current >= WORKFLOW_STEPS.length - 1) {
                window.clearInterval(timer);
                setAuto(false);
                return current;
              }
              return current + 1;
            });
          }, 3600);
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [auto, reduced]);

  const choose = (index: number, method: "pointer" | "keyboard") => {
    setAuto(false);
    setActive(index);
    trackEvent("demo_interaction", {
      demo_view: `workflow_${WORKFLOW_STEPS[index]!.title.toLowerCase().replace(" ", "_")}`,
      input_method: method,
    });
  };

  const step = WORKFLOW_STEPS[active]!;

  return (
    <div ref={ref} onPointerDown={() => setAuto(false)}>
      <div className="relative mt-12">
        <div
          aria-hidden="true"
          className="absolute top-[0.45rem] right-2 left-2 h-px bg-ink-border"
        />
        <motion.div
          aria-hidden="true"
          className="absolute top-[0.4rem] left-2 h-[3px] rounded-full bg-ink-accent"
          initial={false}
          animate={{ width: `${(active / WORKFLOW_STEPS.length) * 100}%` }}
          transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
        <div
          role="tablist"
          aria-label="How the system works"
          className="relative grid grid-cols-5"
          onKeyDown={(event) => {
            const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            let next: number | undefined;
            if (delta) next = (active + delta + WORKFLOW_STEPS.length) % WORKFLOW_STEPS.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = WORKFLOW_STEPS.length - 1;
            if (next === undefined) return;
            event.preventDefault();
            choose(next, "keyboard");
            tabs.current[next]?.focus();
          }}
        >
          {WORKFLOW_STEPS.map((item, index) => {
            const selected = index === active;
            const done = index < active;
            return (
              <button
                key={item.title}
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                id={`workflow-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="workflow-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(index, "pointer")}
                className={`group relative min-h-11 pt-8 pr-2 text-left transition-colors ${selected ? "text-ink-foreground" : "text-ink-muted hover:text-ink-foreground"}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-0 size-4 rounded-full border-[1.5px] transition-all duration-300 ${selected ? "border-ink-accent bg-ink-accent shadow-[0_0_0_6px_color-mix(in_oklab,var(--ink-accent)_22%,transparent)]" : done ? "border-ink-foreground bg-ink-foreground" : "border-ink-muted bg-ink"}`}
                />
                <span className="block font-mono text-[0.68rem] tracking-[0.12em]">
                  0{index + 1}
                </span>
                <span className="mt-1 block text-sm font-medium sm:text-base">{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="workflow-panel"
        role="tabpanel"
        aria-labelledby={`workflow-tab-${active}`}
        className="mt-10 border-t border-ink-border pt-10"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.title}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            {...(reduced ? {} : { exit: { opacity: 0, y: -6 } })}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14"
          >
            <div>
              <h3 className="text-[1.75rem] leading-tight font-medium tracking-tight sm:text-[2.1rem]">
                {step.summary}
              </h3>
              <p className="mt-4 max-w-xl text-base leading-7 text-ink-muted">{step.body}</p>
            </div>
            <div className="rounded-2xl border border-ink-border bg-[color-mix(in_oklab,var(--ink)_86%,white)] p-6">
              <p className="font-mono text-[0.68rem] tracking-[0.14em] text-ink-accent uppercase">
                What it looks like · sample
              </p>
              <dl className="mt-4 divide-y divide-ink-border">
                {step.example.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 py-3 text-sm"
                  >
                    <dt className="text-ink-muted">{label}</dt>
                    <dd className="text-ink-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
