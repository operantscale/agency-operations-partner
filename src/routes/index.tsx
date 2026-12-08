import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ClipboardList,
  Globe,
  LayoutDashboard,
  MessageSquareReply,
  PhoneMissed,
  Play,
  Repeat2,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { HeroEntrance, Reveal } from "@/components/site/reveal";
import { ControlRoom } from "@/components/site/control-room";
import { Workflow } from "@/components/site/workflow";
import { DemoVideo } from "@/components/site/demo-video";
import { SignalField } from "@/components/site/signal-field";
import {
  ChannelWord,
  InquiryTicker,
  LineReveal,
  PathPulse,
  ScrollTilt,
  SignalFlow,
  Spotlight,
} from "@/components/site/motion";
import { trackEvent } from "@/lib/analytics";
import {
  ORGANIZATION_ID,
  WEBSITE_ID,
  defaultPageDescription,
  defaultPageTitle,
  getAbsoluteImageUrl,
  getCanonicalUrl,
  getShareImageMeta,
  organizationDescription,
  siteConfig,
} from "@/lib/seo";

const TITLE = defaultPageTitle;
const DESCRIPTION = defaultPageDescription;

const PROBLEMS = [
  {
    when: "8:12 PM",
    title: "Inquiries that wait until morning",
    body: "A text asks for a ceramic quote after you've packed up. By the time you reply, they've booked whoever answered first.",
  },
  {
    when: "11:40 AM",
    title: "Calls you can't take mid-job",
    body: "You're mid-correction with a polisher in your hand. The call rings out, and not everyone leaves a voicemail.",
  },
  {
    when: "Tuesday",
    title: "Quotes that quietly go cold",
    body: "The quote went out. No reply, no follow-up, and the job disappears without anyone ever saying no.",
  },
  {
    when: "All week",
    title: "Booking by back-and-forth",
    body: "“How much for my SUV?” “Do you need water?” “Is Saturday open?” Typed by hand, between jobs, every week.",
  },
] as const;

const CAPABILITIES = [
  {
    icon: PhoneMissed,
    title: "Missed-call text back",
    body: "A missed call becomes a text conversation instead of a lost lead.",
  },
  {
    icon: MessageSquareReply,
    title: "Instant replies everywhere",
    body: "Texts, website forms and DMs get a first reply within moments, day or night.",
  },
  {
    icon: ShieldCheck,
    title: "Answers from your rules",
    body: "Packages, pricing rules and prep questions answered the way you would, with hand-off when it's unsure.",
  },
  {
    icon: ClipboardList,
    title: "Lead details collected",
    body: "Vehicle, size, condition, service and location gathered before you quote.",
  },
  {
    icon: Repeat2,
    title: "Follow-ups that stop on reply",
    body: "Polite reminders for quiet leads, on a schedule you approve.",
  },
  {
    icon: CalendarCheck,
    title: "Booking and reminders",
    body: "Open slots that respect job length, plus confirmations and reminders.",
  },
  {
    icon: LayoutDashboard,
    title: "One inquiry dashboard",
    body: "Every lead, conversation and status in one place, on your phone.",
  },
  {
    icon: Globe,
    title: "A website that converts",
    body: "Clear packages and a quote request that collects what you need to know.",
  },
] as const;

const SCREENSHOTS = [
  {
    label: "Overview",
    title: "A clear view of the work in motion.",
    description: "Incoming leads, open quotes, bookings and follow-ups in one workspace.",
    src: "/demo-screenshots/overview.jpeg",
    alt: "DetailingOS demo overview with lead pipeline, quote, booking, and follow-up views",
  },
  {
    label: "Leads",
    title: "Every inquiry attached to its details.",
    description: "Customer, vehicle, requested service, source and lead status together.",
    src: "/demo-screenshots/leads.jpeg",
    alt: "DetailingOS demo lead list showing customer, vehicle, service, source, and status",
  },
  {
    label: "Messages",
    title: "Conversations kept in context.",
    description: "One inbox for customer conversations across texts, forms and DMs.",
    src: "/demo-screenshots/messages.jpeg",
    alt: "DetailingOS demo messages inbox with customer conversations",
  },
  {
    label: "Automation",
    title: "The rules behind consistent follow-up.",
    description:
      "Lead response, missed-inquiry recovery, quote follow-up and appointment reminders.",
    src: "/demo-screenshots/automation.jpeg",
    alt: "DetailingOS demo automation center showing sample inquiry and appointment workflows",
  },
  {
    label: "Quotes",
    title: "Quotes and their status in view.",
    description: "Draft, sent, viewed, accepted, declined and expired quotes, all tracked.",
    src: "/demo-screenshots/quotes.jpeg",
    alt: "DetailingOS demo quotes list with sample quote statuses and vehicle services",
  },
  {
    label: "Services",
    title: "A service menu that's easy to manage.",
    description: "Service descriptions, durations and prices that the replies draw from.",
    src: "/demo-screenshots/services.jpeg",
    alt: "DetailingOS demo service list with example detailing prices and durations",
  },
] as const;

const DIFFERENCES = [
  {
    title: "Done for you",
    body: "We set it up, write the replies with you, connect your number and calendar, and keep it running. No new app to learn.",
  },
  {
    title: "Built around detailing",
    body: "Vehicle size, pet hair, coating cure time, mobile water and power. It asks what a detailer needs to know.",
  },
  {
    title: "You stay in control",
    body: "You approve every reply, price rule and follow-up, and you can take over any conversation.",
  },
  {
    title: "Fits what you use",
    body: "Your phone number, your calendar, and the booking tools you already have where they allow it.",
  },
] as const;

const FAQS = [
  {
    q: "What happens on the free demo?",
    a: "We walk you through the system on a sample detailing business, look at how inquiries reach you today, and tell you honestly whether it fits. There's no obligation.",
  },
  {
    q: "What is a lead recovery system for an auto detailing business?",
    a: "It's the part of your business between the first inquiry and the booked job. Every missed call, text, website form and DM gets a reply within moments, the vehicle and service details are collected, quiet quotes get a polite follow-up, and customers book an open slot with confirmations and reminders. Booking software organizes jobs you've already won; lead recovery works on the inquiries you haven't won yet.",
  },
  {
    q: "Is it for mobile detailers, detailing shops or ceramic coating studios?",
    a: "All three, as long as you're an independent business. The questions are set up around your work: address, water and power for mobile jobs, and vehicle condition and photos for paint correction or coating quotes.",
  },
  {
    q: "Do you work with detailers outside the US?",
    a: "Yes. The system runs on your own number, calendar and tools. Phone and texting rules differ by country, so we confirm what's possible where you operate during the review, before anything is built.",
  },

  {
    q: "Will customers feel like they're talking to a robot?",
    a: "Replies are written with you, in your voice. When a customer asks for you, or the system isn't sure, the conversation is handed to you.",
  },
  {
    q: "What if it quotes the wrong price?",
    a: "It only uses the prices and rules you approve. Anything outside them becomes “let me confirm that with the owner” and lands in your dashboard.",
  },
  {
    q: "Do I have to switch booking software?",
    a: "No. We work around the tools you already use where they allow it, and recommend a booking setup only if you don't have one.",
  },
  {
    q: "Can I keep my business phone number?",
    a: "Usually, yes. We confirm the right setup for your number during the review, before anything is built.",
  },
  {
    q: "What about business texting rules?",
    a: "Business texting in the US requires carrier registration. We handle it as part of setup, and messages go only to people who contacted you, with an easy opt-out.",
  },
  {
    q: "What does it cost?",
    a: "It depends on which parts you need. After the demo you get a written scope and price before anything is built.",
  },
  {
    q: "How are hosting, phone and third-party fees handled?",
    a: "Hosting, domains, texting and any third-party tool fees are reviewed with you before implementation and agreed as part of the scope.",
  },
  {
    q: "How does ongoing support work?",
    a: "Ongoing care is agreed separately and defined in writing. It covers monitoring and tuning the system, not unlimited new development.",
  },
] as const;

const HOME_URL = getCanonicalUrl("/");
const SERVICE_ID = `${HOME_URL}#service`;
const VIDEO_ID = `${HOME_URL}#walkthrough-video`;

/**
 * Structured data for the home page, as one graph. Every fact here is also on the page:
 * the service and its parts, the walkthrough video and the FAQ. The Organization node
 * itself is emitted on every page by the root route and is referenced here by @id.
 */
function getHomeSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: HOME_URL,
        name: siteConfig.companyName,
        alternateName: siteConfig.alternateName,
        description: organizationDescription,
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "WebPage",
        "@id": `${HOME_URL}#webpage`,
        url: HOME_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": SERVICE_ID },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: getAbsoluteImageUrl("/demo/poster.jpg"),
          width: 1600,
          height: 900,
        },
        video: { "@id": VIDEO_ID },
      },
      {
        "@type": "Service",
        "@id": SERVICE_ID,
        name: "Detailing Lead Recovery & Booking System",
        serviceType: "Lead recovery and booking automation for auto detailing businesses",
        description:
          "A done-for-you system that replies to missed calls, texts, website forms and DMs within moments, answers common questions from the owner's approved rules, collects vehicle and service details, follows up on quiet quotes, and books confirmed appointments with reminders. OperantScale sets it up and keeps it running.",
        provider: { "@id": ORGANIZATION_ID },
        url: HOME_URL,
        audience: {
          "@type": "BusinessAudience",
          audienceType:
            "Independent auto detailing businesses, including mobile detailers, detailing shops and ceramic coating studios",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "System capabilities",
          itemListElement: CAPABILITIES.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item.title, description: item.body },
          })),
        },
      },
      {
        "@type": "VideoObject",
        "@id": VIDEO_ID,
        name: "Product walkthrough: one missed call becomes a booked appointment",
        description:
          "A 44-second screen recording, with captions, of the Detailing Lead Recovery & Booking System following one sample inquiry through five steps: respond, answer, qualify, follow up and book. Sample data.",
        thumbnailUrl: getAbsoluteImageUrl("/demo/poster.jpg"),
        contentUrl: getAbsoluteImageUrl("/demo/walkthrough.mp4"),
        uploadDate: "2026-12-03",
        duration: "PT44S",
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${HOME_URL}#faq`,
        isPartOf: { "@id": `${HOME_URL}#webpage` },
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: HOME_URL },
      ...getShareImageMeta(),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: HOME_URL }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(getHomeSchema()) }],
  }),
  component: HomePage,
});

function PrimaryCta({ location, inverted = false }: { location: string; inverted?: boolean }) {
  return (
    <Link
      to="/contact"
      onClick={() => trackEvent("cta_click", { cta_name: "book_free_demo", location })}
      className={`arrow-link inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full px-6 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 sm:w-auto ${inverted ? "bg-ink-foreground text-ink hover:bg-ink-accent" : "bg-primary text-primary-foreground hover:bg-accent"}`}
    >
      Book a Free Demo <ArrowRight className="size-4" />
    </Link>
  );
}

function SectionHead({
  eyebrow,
  title,
  body,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  dark?: boolean;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-16">
      <div>
        <p className={`eyebrow ${dark ? "text-ink-accent" : ""}`}>{eyebrow}</p>
        <h2 className="mt-5 max-w-[20ch] text-3xl leading-[1.05] font-medium tracking-[-0.04em] sm:text-[2.75rem] lg:text-[3.25rem]">
          {title}
        </h2>
      </div>
      {body && (
        <p
          className={`max-w-xl text-base leading-7 sm:text-lg sm:leading-8 ${dark ? "text-ink-muted" : "text-muted-foreground"}`}
        >
          {body}
        </p>
      )}
    </div>
  );
}

function HomePage() {
  const [activeShot, setActiveShot] = useState(0);
  const shot = SCREENSHOTS[activeShot]!;
  const reduced = useReducedMotion();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        {/* Hero */}
        <section id="top" className="relative overflow-hidden pt-[4.5rem]">
          <SignalField
            target={[0.72, 0.45]}
            className="[mask-image:radial-gradient(ellipse_75%_95%_at_72%_42%,black_35%,transparent_100%)]"
          />
          <div className="page-container relative grid items-center gap-12 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-14 lg:pt-20 lg:pb-28">
            <div className="min-w-0">
              <HeroEntrance>
                <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card/80 px-3 py-2 shadow-[0_12px_30px_-22px_rgba(19,30,49,0.35)] backdrop-blur-sm">
                  <span className="size-2.5 rounded-full bg-accent" aria-hidden="true" />
                  <span className="eyebrow text-[0.62rem] tracking-[0.18em]">
                    Lead recovery &amp; booking for auto detailers
                  </span>
                </div>
              </HeroEntrance>
              <h1 className="mt-7 text-[clamp(2.75rem,5.6vw,5.4rem)] leading-[0.97] font-medium tracking-[-0.055em]">
                <LineReveal
                  lines={["Answer every", <ChannelWord key="w" />, "Book more", "detailing jobs."]}
                />
              </h1>
              <HeroEntrance delay={0.16}>
                <p className="mt-7 max-w-[36rem] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  OperantScale sets up and runs a Lead Recovery &amp; Booking System for independent
                  detailers. It replies to calls, texts and form inquiries within moments, answers
                  the usual questions, follows up when customers go quiet, and puts confirmed jobs
                  on your calendar.
                </p>
              </HeroEntrance>
              <HeroEntrance delay={0.24}>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <PrimaryCta location="hero" />
                  <Link
                    to="/"
                    hash="walkthrough"
                    onClick={() =>
                      trackEvent("cta_click", { cta_name: "watch_how_it_works", location: "hero" })
                    }
                    className="inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full border border-border bg-background px-6 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:border-primary sm:w-auto"
                  >
                    <Play className="size-4 fill-current" /> Watch How It Works
                  </Link>
                </div>
              </HeroEntrance>
              <HeroEntrance delay={0.3}>
                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  {["Set up and run for you", "Your prices, your rules", "Built for detailers"].map(
                    (item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="size-4 text-accent" aria-hidden="true" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </HeroEntrance>
            </div>
            <Reveal delay={0.15} className="min-w-0">
              <ControlRoom />
            </Reveal>
          </div>
        </section>

        <InquiryTicker />

        {/* Problems */}
        <section id="problem" className="scroll-mt-20 border-y border-border bg-surface">
          <div className="page-container section-space">
            <Reveal>
              <SectionHead
                eyebrow="The gap between inquiry and appointment"
                title="Most lost jobs never say no. They go quiet."
                body="Your work is good. The problem is the hours around it: the calls, texts and DMs that arrive while you're on a car, and the quotes nobody had time to chase."
              />
            </Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROBLEMS.map((problem) => (
                <div key={problem.title} className="h-full">
                  <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-[0_16px_34px_-30px_rgba(19,30,49,0.42)]">
                    <span className="font-mono text-[1.35rem] tracking-[-0.02em]">
                      {problem.when}
                    </span>
                    <h3 className="mt-6 text-lg font-medium">{problem.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{problem.body}</p>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The system */}
        <section id="system" className="scroll-mt-20">
          <div className="page-container section-space">
            <Reveal>
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
                <div>
                  <p className="eyebrow">The Detailing Lead Recovery &amp; Booking System</p>
                  <h2 className="mt-5 max-w-[18ch] text-3xl leading-[1.05] font-medium tracking-[-0.04em] sm:text-[2.75rem] lg:text-[3.25rem]">
                    One connected system between the inquiry and the booked job.
                  </h2>
                </div>
                <div className="lg:pt-10">
                  <p className="text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                    Booking software organizes the jobs you've already won. This system works on the
                    part before: the inquiry. It isn't five tools stitched together, and it isn't an
                    app you have to learn. We build it around how your business already takes
                    inquiries, and we keep it running.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="mt-14">
              <SignalFlow />
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 bg-ink text-ink-foreground">
          <div className="page-container section-space">
            <Reveal>
              <SectionHead
                dark
                eyebrow="How it works"
                title="Five steps from first message to booked job."
                body="One inquiry, followed all the way through. Select a step to see what happens and what it looks like."
              />
            </Reveal>
            <Reveal delay={0.08}>
              <Workflow />
            </Reveal>
          </div>
        </section>

        {/* Capabilities */}
        <section id="capabilities" className="scroll-mt-20">
          <div className="page-container section-space">
            <Reveal>
              <SectionHead
                eyebrow="Capabilities"
                title="Everything between “Hi, how much?” and a booked job."
                body="Each part does one job well, and they all share the same lead record, so nothing gets lost between them."
              />
            </Reveal>
            <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
              {CAPABILITIES.map(({ icon: Icon, title, body }) => (
                <Spotlight key={title} className="group h-full overflow-hidden bg-card">
                  <div className="relative h-full p-4 transition-colors duration-300 sm:p-7">
                    <span className="inline-flex size-10 items-center justify-center rounded-full border border-border text-accent transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:border-accent">
                      <Icon className="size-[1.1rem]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-[0.95rem] leading-snug font-medium sm:mt-6 sm:text-base">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
                  </div>
                </Spotlight>
              ))}
            </div>
          </div>
        </section>

        {/* Product showcase */}
        <section id="dashboard" className="scroll-mt-20 border-y border-border bg-surface">
          <div className="page-container section-space">
            <Reveal>
              <SectionHead
                eyebrow="Inside the dashboard"
                title="See every lead and where it stands."
                body="The demo workspace below uses sample data. Your setup is configured around your services, tools and the way you work."
              />
            </Reveal>
            <ScrollTilt className="mt-10">
              <div className="overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-[0_40px_80px_-50px_rgba(11,37,69,0.45)]">
                <div
                  className="flex gap-2 overflow-x-auto border-b border-border p-3 sm:px-5 sm:py-4"
                  role="tablist"
                  aria-label="Dashboard views"
                >
                  {SCREENSHOTS.map((item, index) => (
                    <button
                      key={item.label}
                      id={`shot-tab-${index}`}
                      type="button"
                      role="tab"
                      tabIndex={activeShot === index ? 0 : -1}
                      aria-selected={activeShot === index}
                      aria-controls="shot-panel"
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                        event.preventDefault();
                        const next =
                          (index + (event.key === "ArrowRight" ? 1 : SCREENSHOTS.length - 1)) %
                          SCREENSHOTS.length;
                        setActiveShot(next);
                        document.getElementById(`shot-tab-${next}`)?.focus();
                      }}
                      onClick={() => {
                        if (activeShot !== index) {
                          trackEvent("demo_interaction", {
                            demo_view: item.label.toLowerCase(),
                            input_method: "pointer",
                          });
                        }
                        setActiveShot(index);
                      }}
                      className={`min-h-11 shrink-0 rounded-full border px-4 text-sm transition-colors ${activeShot === index ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-foreground"}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div
                  id="shot-panel"
                  role="tabpanel"
                  aria-labelledby={`shot-tab-${activeShot}`}
                  className="grid lg:grid-cols-[minmax(0,0.32fr)_minmax(0,0.68fr)]"
                >
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <p className="eyebrow">Dashboard · {shot.label}</p>
                    <h3 className="mt-5 text-2xl leading-tight font-medium sm:text-3xl">
                      {shot.title}
                    </h3>
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                      {shot.description}
                    </p>
                    <p className="mt-7 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
                      Demo workspace with sample data. Features depend on the agreed scope.
                    </p>
                  </div>
                  <div className="min-w-0 border-t border-border bg-background lg:border-t-0 lg:border-l">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={shot.src}
                        src={shot.src}
                        alt={shot.alt}
                        width={1600}
                        height={780}
                        loading="lazy"
                        decoding="async"
                        initial={reduced ? false : { opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        {...(reduced ? {} : { exit: { opacity: 0, x: -8 } })}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full"
                      />
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </ScrollTilt>
          </div>
        </section>

        {/* Demo video */}
        <section id="walkthrough" className="scroll-mt-20">
          <div className="page-container section-space">
            <Reveal>
              <SectionHead
                eyebrow="Product walkthrough"
                title="Watch one missed call become a booked Saturday."
                body="A 44-second recording of the system's screens, following one sample inquiry through all five steps. Captions included."
              />
            </Reveal>
            <Reveal delay={0.08} className="mt-10">
              <DemoVideo />
            </Reveal>
          </div>
        </section>

        {/* Why OperantScale */}
        <section id="why" className="scroll-mt-20 bg-ink text-ink-foreground">
          <div className="page-container section-space">
            <Reveal>
              <SectionHead
                dark
                eyebrow="Why OperantScale"
                title="Not another app to learn."
                body="Detailing software gives you tools to run. We give you a system that's already running, built and maintained around your business."
              />
            </Reveal>
            <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {DIFFERENCES.map((item) => (
                <div key={item.title}>
                  <div className="border-t border-ink-border pt-6">
                    <h3 className="text-lg font-medium">{item.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-ink-muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Reveal delay={0.1}>
              <div className="mt-16 grid gap-8 rounded-[1.75rem] border border-ink-border p-7 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
                <div>
                  <p className="eyebrow text-ink-accent">A straight answer</p>
                  <h3 className="mt-4 text-2xl leading-tight font-medium tracking-tight sm:text-3xl">
                    No wall of logos. A working demo instead.
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-ink-muted sm:text-base">
                    We're a new, focused team, so we won't show you borrowed stats or testimonials.
                    You'll see the system answer, follow up and book on a sample business before you
                    decide anything.
                  </p>
                </div>
                <div className="border-t border-ink-border pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-14">
                  <p className="eyebrow text-ink-accent">Selected project · Precision Toronto</p>
                  <p className="mt-4 text-sm leading-7 text-ink-muted sm:text-base">
                    A customer-facing detailing website and booking flow, connected to an internal
                    view of customers, vehicles and appointments.
                  </p>
                  <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                    {[
                      "Service discovery and selection",
                      "Appointment booking flow",
                      "Customer and vehicle records",
                      "Admin workflow visibility",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-ink-accent" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-xs text-ink-muted">
                    Project overview; no performance results are implied.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20">
          <div className="page-container grid gap-10 section-space lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-20">
            <Reveal>
              <p className="eyebrow">Questions owners ask</p>
              <h2 className="mt-5 text-3xl leading-tight font-medium tracking-tight sm:text-4xl">
                Straight answers before you book.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">
                Something else on your mind? Ask it on the demo, or email{" "}
                <a
                  href="mailto:sabeeh@operantscale.com"
                  onClick={() => trackEvent("email_click", { location: "faq" })}
                  className="text-foreground underline underline-offset-4"
                >
                  sabeeh@operantscale.com
                </a>
                .
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <Accordion type="single" collapsible className="w-full border-t border-border">
                {FAQS.map((f, i) => (
                  <AccordionItem key={f.q} value={`item-${i}`} className="border-border">
                    <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent
                      forceMount
                      className="max-w-2xl pb-6 text-sm leading-7 text-muted-foreground"
                    >
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="relative overflow-hidden bg-ink text-ink-foreground">
          <SignalField
            dark
            target={[0.86, 0.62]}
            className="[mask-image:radial-gradient(ellipse_at_80%_60%,black,transparent_75%)]"
          />
          <div className="page-container relative py-20 sm:py-28">
            <Reveal>
              <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
                <div className="w-full lg:max-w-3xl">
                  <div className="mb-12 max-w-xl">
                    <PathPulse dark />
                  </div>
                  <p className="eyebrow text-ink-accent">Free demo</p>
                  <h2 className="mt-5 max-w-[14ch] text-[clamp(2.4rem,5vw,4.5rem)] leading-[1] font-medium tracking-[-0.05em]">
                    See it answer, follow up and book.
                  </h2>
                  <p className="mt-6 max-w-xl text-base leading-7 text-ink-muted sm:text-lg">
                    A short demo on a sample detailing business, then an honest look at whether it
                    fits yours. No obligation.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <PrimaryCta location="final_cta" inverted />
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
