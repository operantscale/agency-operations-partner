import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Headline lines that rise into place on first paint (CSS only, so    */
/* nothing is hidden before hydration). Reduced motion: shown at once. */
/* ------------------------------------------------------------------ */
export function LineReveal({ lines, className }: { lines: ReactNode[]; className?: string }) {
  return (
    <span className={className}>
      {lines.map((line, index) => (
        <span key={index} className="line-reveal block overflow-hidden pb-[0.08em]">
          <span className="block" style={{ "--d": `${120 + index * 110}ms` } as CSSProperties}>
            {line}
          </span>
          {/* Keeps words apart in the text content (e.g. a search engine's view of the H1). */}{" "}
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* A word that cycles through the ways customers reach a detailer.      */
/* The server-rendered word is "inquiry.", so the H1 text is a clean   */
/* sentence ("Answer every inquiry. Book more detailing jobs.") for     */
/* search engines; it is no longer duplicated by a screen-reader copy.  */
/* ------------------------------------------------------------------ */
const CHANNEL_WORDS = ["inquiry.", "missed call.", "text.", "web form.", "DM."];

export function ChannelWord() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % CHANNEL_WORDS.length), 2200);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={CHANNEL_WORDS[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {CHANNEL_WORDS[index]}
        </motion.span>
      </AnimatePresence>
      <span
        aria-hidden="true"
        className="absolute right-[0.4em] bottom-[0.06em] left-0 h-[0.07em] overflow-hidden rounded-full bg-border"
      >
        {!reduced && (
          <motion.span
            key={`bar-${index}`}
            className="block h-full origin-left bg-accent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 2.2, ease: "linear" }}
          />
        )}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Ticker of the questions detailers answer by hand every week.         */
/* ------------------------------------------------------------------ */
const QUESTIONS_A = [
  "How much for a full detail on a Tahoe?",
  "Do you need water and power?",
  "Can you get dog hair out of cloth seats?",
  "Are you open this Saturday?",
  "How long does a ceramic coating take?",
  "Do you come to apartments?",
  "What's included in the interior package?",
];
const QUESTIONS_B = [
  "Missed call · 7:48 PM",
  "Quote for paint correction on a black Model 3?",
  "Do you do fleet vans?",
  "Can I book for my wife's car too?",
  "What's your service area?",
  "Is there a deposit?",
  "Instagram DM · 11:02 PM",
];

function TickerRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="ticker-mask flex overflow-hidden">
      <div
        className={`ticker-track flex shrink-0 gap-3 pr-3 ${reverse ? "ticker-reverse" : ""}`}
        aria-hidden="true"
      >
        {[...items, ...items].map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-border bg-card px-4 py-2.5 text-sm whitespace-nowrap text-foreground shadow-[0_10px_22px_-22px_rgba(19,30,49,0.5)]"
          >
            <span
              className={`size-1.5 rounded-full ${item.includes("·") ? "bg-accent" : "bg-muted-foreground/50"}`}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function InquiryTicker() {
  return (
    <section aria-label="Examples of customer inquiries" className="border-t border-border py-9">
      <p className="page-container mb-5 text-sm text-muted-foreground">
        The questions that arrive while you're working. Every one of them gets an answer.
      </p>
      <div className="space-y-3">
        <TickerRow items={QUESTIONS_A} />
        <TickerRow items={QUESTIONS_B} reverse />
      </div>
      <ul className="sr-only">
        {[...QUESTIONS_A, ...QUESTIONS_B].map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Signal flow: every channel into one system, out to a booked job.     */
/* Lines are drawn in a 100×100 space stretched over a 30/40/30 grid.   */
/* ------------------------------------------------------------------ */
const INPUTS = ["Missed calls", "Text messages", "Website quote forms", "Instagram & Facebook DMs"];
const OUTPUTS = [
  ["Booked on your calendar", "With vehicle, service and address"],
  ["Every lead on one dashboard", "Who asked, and where it stands"],
  ["Handed to you when needed", "Odd requests and big quotes"],
] as const;

export function SignalFlow() {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = size;
  const gutter = 16; // the cards' inner padding next to the lines
  const inY = INPUTS.map((_, i) => ((i + 0.5) / INPUTS.length) * h);
  const outY = OUTPUTS.map((_, i) => ((i + 0.5) / OUTPUTS.length) * h);
  const curve = (x1: number, y1: number, x2: number, y2: number) =>
    `M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`;
  const paths =
    w > 0
      ? [
          ...inY.map((y) => curve(w * 0.3 - gutter, y, w * 0.4, h / 2)),
          ...outY.map((y) => curve(w * 0.6, h / 2, w * 0.7 + gutter, y)),
        ]
      : [];

  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
        viewBox={`0 0 ${Math.max(w, 1)} ${Math.max(h, 1)}`}
        aria-hidden="true"
      >
        {paths.map((d, i) => (
          <g key={d}>
            <motion.path
              d={d}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth={1.25}
              initial={reduced ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            />
            {!reduced && (
              <path
                d={d}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth={2}
                strokeLinecap="round"
                pathLength={100}
                className="signal-pulse"
                style={{ animationDelay: `${(i % 4) * 0.55 + (i >= INPUTS.length ? 1.1 : 0)}s` }}
              />
            )}
          </g>
        ))}
      </svg>

      <div
        ref={box}
        className="relative grid gap-6 md:h-[27rem] md:grid-cols-[30%_40%_30%] md:gap-0"
      >
        <ul className="grid gap-2 md:grid-rows-4 md:gap-0">
          {INPUTS.map((input) => (
            <li key={input} className="flex items-center md:pr-4">
              <span className="w-full rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-medium shadow-[0_16px_34px_-30px_rgba(19,30,49,0.42)]">
                {input}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-center">
          <div className="relative w-full rounded-[1.5rem] bg-ink p-6 text-ink-foreground shadow-[0_30px_60px_-36px_rgba(11,37,69,0.6)] md:w-1/2 md:p-5">
            {!reduced && (
              <span
                aria-hidden="true"
                className="hub-ring absolute -inset-px rounded-[1.5rem] border border-ink-accent/50"
              />
            )}
            <p className="font-mono text-[0.62rem] tracking-[0.14em] text-ink-accent uppercase">
              OperantScale
            </p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {["Respond", "Answer", "Qualify", "Follow up", "Book"].map((step, i) => (
                <li key={step} className="flex items-center gap-2.5">
                  <span className="font-mono text-[0.62rem] text-ink-muted">0{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ul className="grid gap-2 md:grid-rows-3 md:gap-0">
          {OUTPUTS.map(([title, body]) => (
            <li key={title} className="flex items-center md:pl-4">
              <span className="w-full rounded-xl border border-border bg-card px-4 py-3.5 shadow-[0_16px_34px_-30px_rgba(19,30,49,0.42)]">
                <span className="block text-sm font-medium">{title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Product frame that tilts back and settles flat as it scrolls in.     */
/* ------------------------------------------------------------------ */
export function ScrollTilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const rotateX = useTransform(smooth, [0, 1], [16, 0]);
  const scale = useTransform(smooth, [0, 1], [0.92, 1]);
  const y = useTransform(smooth, [0, 1], [40, 0]);

  return (
    <div ref={ref} className={`[perspective:1600px] ${className ?? ""}`}>
      <motion.div
        style={reduced ? {} : { rotateX, scale, y, transformOrigin: "50% 0%" }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A soft light that follows the pointer inside a card (hover only).    */
/* ------------------------------------------------------------------ */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`spotlight relative ${className ?? ""}`}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
        event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reading progress along the bottom edge of the fixed header.          */
/* ------------------------------------------------------------------ */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-accent"
    />
  );
}

/* ------------------------------------------------------------------ */
/* The five-step path, drawn with a pulse travelling to "Book".          */
/* ------------------------------------------------------------------ */
export function PathPulse({ dark = false }: { dark?: boolean }) {
  const steps = ["Respond", "Answer", "Qualify", "Follow up", "Book"];
  return (
    <div className="relative" aria-hidden="true">
      <div
        className={`absolute top-[5px] right-0 left-0 h-px ${dark ? "bg-ink-border" : "bg-border"}`}
      />
      <div className="path-pulse absolute top-[4px] left-0 h-[3px] w-24 rounded-full" />
      <ol className="relative grid grid-cols-5">
        {steps.map((step, i) => (
          <li key={step}>
            <span
              className={`block size-3 rounded-full border-[1.5px] ${i === steps.length - 1 ? "border-ink-accent bg-ink-accent" : dark ? "border-ink-muted bg-ink" : "border-border bg-background"}`}
            />
            <span
              className={`mt-3 block text-xs sm:text-sm ${dark ? "text-ink-muted" : "text-muted-foreground"}`}
            >
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
