import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Instagram, Mail, Play } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { HeroEntrance, Reveal } from "@/components/site/reveal";
import { discoverySchema, submitDiscoveryRequest } from "@/lib/discovery.functions";
import { trackEvent } from "@/lib/analytics";
import { getAbsoluteImageUrl, getCanonicalUrl, siteConfig } from "@/lib/seo";

const TITLE = "Book a Free Demo | OperantScale";
const DESCRIPTION =
  "Book a free demo of the Detailing Lead Recovery & Booking System. See it answer, follow up and book on a sample detailing business.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: getCanonicalUrl("/contact") },
      { property: "og:image", content: getAbsoluteImageUrl() },
      { property: "og:image:alt", content: siteConfig.ogImageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: getAbsoluteImageUrl() },
    ],
    links: [{ rel: "canonical", href: getCanonicalUrl("/contact") }],
  }),
  component: ContactPage,
});

const CONTACT_METHODS = [
  "Phone calls and text messages",
  "Instagram or Facebook messages",
  "Existing website or contact form",
  "Booking software",
  "A mix of these",
  "Other",
];

const CHALLENGES = [
  "Missing calls and texts while working",
  "Inquiries that come in after hours",
  "Quotes that never get a follow-up",
  "Too much back-and-forth to book a job",
  "No clear website or quote request",
  "Not sure yet",
];

const DEMO_INCLUDES = [
  "The system answering, following up and booking on a sample detailing business",
  "A look at how inquiries reach you today and where they stall",
  "An honest recommendation, plus a written scope and price if it fits",
];

const NEXT_STEPS = [
  ["Send the form", "It takes about two minutes."],
  ["We reply by email", "We suggest a few times for a short video call."],
  ["See the demo", "Then decide, with no obligation."],
] as const;

type FormState = Record<string, string>;
const SUBMISSION_ERROR_MESSAGE = "We couldn't submit your request right now. Please try again.";
const inputClass =
  "mt-2 h-12 w-full rounded-xl border border-[color-mix(in_oklab,var(--muted-foreground)_70%,var(--border))] bg-background px-4 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm";

function Field({
  name,
  label,
  required = false,
  hint,
  error,
  children,
  className = "",
}: {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | undefined;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-medium text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-accent">
            *
          </span>
        ) : (
          <span className="ml-2 text-xs font-normal text-muted-foreground">Optional</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-2 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-2 text-xs text-destructive">
          Error: {error}
        </p>
      )}
    </div>
  );
}

function ContactPage() {
  const submit = useServerFn(submitDiscoveryRequest);
  const [values, setValues] = useState<FormState>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [formError, setFormError] = useState("");
  const formStarted = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const trackFormStart = () => {
    if (formStarted.current) return;
    formStarted.current = true;
    trackEvent("form_start", { form_name: "operational_discovery" });
  };

  const set = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  };

  const describedBy = (name: string, hasHint = false) =>
    errors[name] ? `${name}-error` : hasHint ? `${name}-hint` : undefined;

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;
    setFormError("");

    const parsed = discoverySchema.safeParse({
      fullName: values["fullName"] ?? "",
      workEmail: values["workEmail"] ?? "",
      phone: values["phone"] ?? "",
      shopName: values["shopName"] ?? "",
      shopWebsite: values["shopWebsite"] ?? "",
      currentContactMethod: values["currentContactMethod"] ?? "",
      mainChallenge: values["mainChallenge"] ?? "",
      servicesAndArea: values["servicesAndArea"] ?? "",
      packageInterest: "Detailing Lead Recovery & Booking System demo",
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setStatus("error");
      const first = Object.keys(next)[0];
      if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    trackEvent("form_submit", { form_name: "operational_discovery" });
    setStatus("loading");

    try {
      const result = await submit({ data: parsed.data });
      const ok = Boolean(
        result && typeof result === "object" && "ok" in result && result.ok === true,
      );
      if (!ok) throw new Error(SUBMISSION_ERROR_MESSAGE);
      if (result.emailDeliverySucceeded) {
        // Primary GA4 conversion/key-event candidate. Configure it as a key event in GA4.
        trackEvent("form_success", { form_name: "operational_discovery" });
      }
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("error");
      console.error("Demo request submission failed", err);
      const message = err instanceof Error ? err.message : SUBMISSION_ERROR_MESSAGE;
      setFormError(message || SUBMISSION_ERROR_MESSAGE);
    }
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="pt-[4.5rem]">
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="grid-lines pointer-events-none absolute inset-x-0 top-0 h-[32rem] [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-60"
          />
          <div className="page-container relative grid gap-10 pt-12 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-x-16 lg:gap-y-0 lg:pt-20 lg:pb-28">
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <HeroEntrance>
                <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card/80 px-3 py-2 shadow-[0_12px_30px_-22px_rgba(19,30,49,0.35)]">
                  <span className="size-2.5 rounded-full bg-accent" aria-hidden="true" />
                  <span className="eyebrow text-[0.62rem] tracking-[0.18em]">Free demo</span>
                </div>
              </HeroEntrance>
              <HeroEntrance delay={0.08}>
                <h1 className="mt-7 max-w-[14ch] text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1] font-medium tracking-[-0.05em]">
                  See it answer, follow up and book.
                </h1>
              </HeroEntrance>
              <HeroEntrance delay={0.14}>
                <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  Book a free demo of the Detailing Lead Recovery &amp; Booking System. Tell us a
                  little about your business and we'll set up a short call.
                </p>
              </HeroEntrance>
            </div>

            <Reveal
              delay={0.1}
              className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
            >
              {status === "success" ? (
                <div
                  className="rounded-[1.75rem] border border-border bg-card p-8 shadow-[0_24px_55px_-36px_rgba(11,37,69,0.4)] sm:p-12"
                  role="status"
                  aria-live="polite"
                >
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-6 text-2xl font-medium tracking-tight sm:text-3xl">
                    Thanks. Your demo request is in.
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                    We'll review your details and email you at{" "}
                    <span className="font-medium text-foreground">{values["workEmail"]}</span> to
                    set up a time. A confirmation is on its way too.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link
                      to="/"
                      hash="walkthrough"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent"
                    >
                      <Play className="size-4 fill-current" aria-hidden="true" /> Watch the
                      walkthrough
                    </Link>
                    <Link
                      to="/"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-medium hover:border-primary"
                    >
                      Back to homepage
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  ref={formRef}
                  onSubmit={onSubmit}
                  onFocusCapture={trackFormStart}
                  noValidate
                  aria-labelledby="form-title"
                  className="rounded-[1.75rem] border border-border bg-card p-6 shadow-[0_24px_55px_-36px_rgba(11,37,69,0.4)] sm:p-9"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-6">
                    <h2 id="form-title" className="text-xl font-medium tracking-tight sm:text-2xl">
                      Request your free demo
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-accent">*</span> Required
                    </p>
                  </div>

                  <fieldset className="mt-6 grid gap-5 sm:grid-cols-2">
                    <legend className="eyebrow mb-1 sm:col-span-2">About you</legend>
                    <Field name="fullName" label="Full name" required error={errors["fullName"]}>
                      <input
                        id="fullName"
                        name="fullName"
                        autoComplete="name"
                        required
                        value={values["fullName"] ?? ""}
                        onChange={(e) => set("fullName", e.target.value)}
                        aria-invalid={Boolean(errors["fullName"])}
                        aria-describedby={describedBy("fullName")}
                        className={inputClass}
                      />
                    </Field>
                    <Field name="workEmail" label="Email" required error={errors["workEmail"]}>
                      <input
                        id="workEmail"
                        name="workEmail"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        required
                        value={values["workEmail"] ?? ""}
                        onChange={(e) => set("workEmail", e.target.value)}
                        aria-invalid={Boolean(errors["workEmail"])}
                        aria-describedby={describedBy("workEmail")}
                        className={inputClass}
                      />
                    </Field>
                    <Field
                      name="phone"
                      label="Phone"
                      hint="If you'd rather we text or call."
                      error={errors["phone"]}
                      className="sm:col-span-2"
                    >
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        value={values["phone"] ?? ""}
                        onChange={(e) => set("phone", e.target.value)}
                        aria-invalid={Boolean(errors["phone"])}
                        aria-describedby={describedBy("phone", true)}
                        className={inputClass}
                      />
                    </Field>
                  </fieldset>

                  <fieldset className="mt-8 grid gap-5 sm:grid-cols-2">
                    <legend className="eyebrow mb-1 w-full border-t border-border pt-7">
                      Your business
                    </legend>
                    <Field
                      name="shopName"
                      label="Business name"
                      required
                      error={errors["shopName"]}
                      className="sm:col-span-2"
                    >
                      <input
                        id="shopName"
                        name="shopName"
                        autoComplete="organization"
                        required
                        value={values["shopName"] ?? ""}
                        onChange={(e) => set("shopName", e.target.value)}
                        aria-invalid={Boolean(errors["shopName"])}
                        aria-describedby={describedBy("shopName")}
                        className={inputClass}
                      />
                    </Field>
                    <Field
                      name="shopWebsite"
                      label="Website or social profile"
                      hint="A website isn't required."
                      error={errors["shopWebsite"]}
                      className="sm:col-span-2"
                    >
                      <input
                        id="shopWebsite"
                        name="shopWebsite"
                        type="url"
                        autoComplete="url"
                        inputMode="url"
                        placeholder="https://"
                        value={values["shopWebsite"] ?? ""}
                        onChange={(e) => set("shopWebsite", e.target.value)}
                        aria-invalid={Boolean(errors["shopWebsite"])}
                        aria-describedby={describedBy("shopWebsite", true)}
                        className={inputClass}
                      />
                    </Field>
                    <Field
                      name="currentContactMethod"
                      label="How do customers reach you now?"
                      required
                      error={errors["currentContactMethod"]}
                    >
                      <select
                        id="currentContactMethod"
                        name="currentContactMethod"
                        required
                        value={values["currentContactMethod"] ?? ""}
                        onChange={(e) => set("currentContactMethod", e.target.value)}
                        aria-invalid={Boolean(errors["currentContactMethod"])}
                        aria-describedby={describedBy("currentContactMethod")}
                        className={inputClass}
                      >
                        <option value="">Select one</option>
                        {CONTACT_METHODS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field
                      name="mainChallenge"
                      label="Biggest challenge right now"
                      error={errors["mainChallenge"]}
                    >
                      <select
                        id="mainChallenge"
                        name="mainChallenge"
                        value={values["mainChallenge"] ?? ""}
                        onChange={(e) => set("mainChallenge", e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select one</option>
                        {CHALLENGES.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field
                      name="servicesAndArea"
                      label="Services and service area"
                      error={errors["servicesAndArea"]}
                      className="sm:col-span-2"
                    >
                      <textarea
                        id="servicesAndArea"
                        name="servicesAndArea"
                        rows={3}
                        placeholder="For example: mobile detailing, ceramic coating and paint correction around Dallas."
                        value={values["servicesAndArea"] ?? ""}
                        onChange={(e) => set("servicesAndArea", e.target.value)}
                        aria-invalid={Boolean(errors["servicesAndArea"])}
                        aria-describedby={describedBy("servicesAndArea")}
                        className={`${inputClass} h-auto resize-y py-3`}
                      />
                    </Field>
                  </fieldset>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-6 rounded-xl border border-destructive/40 px-4 py-3 text-sm text-destructive"
                    >
                      {formError} You can also email{" "}
                      <a className="underline" href={`mailto:${siteConfig.email}`}>
                        {siteConfig.email}
                      </a>
                      .
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="arrow-link mt-8 inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent disabled:translate-y-0 disabled:opacity-60"
                  >
                    {status === "loading" ? "Sending…" : "Book My Free Demo"}
                    {status !== "loading" && <ArrowRight className="size-4" aria-hidden="true" />}
                  </button>
                  <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
                    No obligation. We use your details only to arrange the demo. See our{" "}
                    <Link to="/privacy" className="underline underline-offset-2">
                      privacy policy
                    </Link>
                    .
                  </p>
                </form>
              )}
            </Reveal>
            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              <Reveal delay={0.18}>
                <div className="border-t border-border pt-8 lg:mt-10">
                  <p className="eyebrow">What you'll see</p>
                  <ul className="mt-5 space-y-4">
                    {DEMO_INCLUDES.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm leading-6">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
                  {NEXT_STEPS.map(([title, body], index) => (
                    <li key={title} className="bg-card p-5">
                      <span className="font-mono text-[0.68rem] tracking-[0.14em] text-accent">
                        STEP {index + 1}
                      </span>
                      <p className="mt-3 text-sm font-medium">{title}</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{body}</p>
                    </li>
                  ))}
                </ol>
                <dl className="mt-10 grid gap-6 border-t border-border pt-8 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="eyebrow">Email</dt>
                    <dd className="mt-2">
                      <a
                        href={`mailto:${siteConfig.email}`}
                        onClick={() => trackEvent("email_click", { location: "contact_page" })}
                        className="inline-flex items-center gap-2 text-foreground underline-offset-4 hover:underline"
                      >
                        <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
                        {siteConfig.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Instagram</dt>
                    <dd className="mt-2">
                      <a
                        href={siteConfig.social.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-foreground underline-offset-4 hover:underline"
                      >
                        <Instagram className="size-4 text-muted-foreground" aria-hidden="true" />
                        @operantscale
                      </a>
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="eyebrow">Who we work with</dt>
                    <dd className="mt-2 text-muted-foreground">
                      Independent and mobile auto detailers in the United States.
                    </dd>
                  </div>
                </dl>
                <Link
                  to="/"
                  hash="walkthrough"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-accent"
                >
                  <Play className="size-4 fill-current" aria-hidden="true" /> Watch the 44-second
                  walkthrough first
                </Link>
              </Reveal>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
