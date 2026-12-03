import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ScrollProgress } from "./motion";
import { trackEvent } from "@/lib/analytics";

const NAV = [
  { label: "The Problem", hash: "problem" },
  { label: "How It Works", hash: "how-it-works" },
  { label: "Dashboard", hash: "dashboard" },
  { label: "Walkthrough", hash: "walkthrough" },
  { label: "Why Us", hash: "why" },
  { label: "FAQ", hash: "faq" },
];

function trackReview(location: string) {
  trackEvent("cta_click", { cta_name: "book_free_demo", location });
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveHash("");
      return;
    }
    const ids = [
      "top",
      "problem",
      "system",
      "how-it-works",
      "capabilities",
      "dashboard",
      "walkthrough",
      "why",
      "faq",
    ];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target instanceof HTMLElement) setActiveHash(visible.target.id);
      },
      { rootMargin: "-25% 0px -62% 0px", threshold: [0, 0.15, 0.4] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${scrolled || open ? "border-border bg-background/95 shadow-[0_8px_30px_-24px_rgba(11,37,69,0.5)] backdrop-blur-md" : "border-transparent bg-background/80 backdrop-blur-sm"}`}
    >
      {pathname === "/" && <ScrollProgress />}
      <div className="page-container flex h-[4.5rem] items-center justify-between">
        <Link to="/" aria-label="OperantScale home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-4 xl:flex xl:gap-6">
          {NAV.map((item) => (
            <Link
              key={item.hash}
              to="/"
              hash={item.hash}
              aria-current={activeHash === item.hash ? "location" : undefined}
              className={`relative whitespace-nowrap py-3 text-[0.82rem] transition-colors hover:text-foreground ${activeHash === item.hash ? "text-foreground" : "text-muted-foreground"}`}
            >
              {item.label}
              {activeHash === item.hash && (
                <span
                  className="absolute inset-x-0 -bottom-[0.05rem] h-px bg-foreground"
                  aria-hidden="true"
                />
              )}
            </Link>
          ))}
          <Link
            to="/contact"
            onClick={() => trackReview("header")}
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-primary px-5 text-[0.8rem] font-medium text-primary-foreground transition-colors hover:bg-accent"
          >
            Book a Free Demo
          </Link>
        </nav>
        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center text-foreground xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-background pt-3 pb-7 xl:hidden"
        >
          <nav aria-label="Mobile" className="page-container flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.hash}
                to="/"
                hash={item.hash}
                onClick={() => setOpen(false)}
                aria-current={activeHash === item.hash ? "location" : undefined}
                className="flex min-h-12 items-center border-b border-border text-base text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => {
                setOpen(false);
                trackReview("mobile_menu");
              }}
              className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              Book a Free Demo
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
