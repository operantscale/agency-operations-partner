# OperantScale Keyword Strategy

Date: 8 December 2026.

## Data sources and limits

- **Google Trends** (through Firecrawl's Trends provider), worldwide and by country, 12-month and 5-year windows. Trends values are **relative (0–100), not search volumes**.
- **Live SERPs** (through Firecrawl search) for the US, UK and Australia.
- **Not available**: absolute monthly volumes, keyword difficulty and CPC. There was no Search Console data and no paid keyword tool, and Google Autocomplete was blocked from this environment. Wherever volume or difficulty appears below, it says **unknown**.

## Market and terminology findings (verified, Google Trends)

**"auto detailing" / "car detailing" / "car valeting" / "mobile detailing"**, share of searches by country (12 months):

| Country | auto detailing | car detailing | car valeting | mobile detailing |
|---|---|---|---|---|
| United States | 25 | 53 | 0 | 22 |
| Canada | 24 | 63 | 0 | 13 |
| United Kingdom | 9 | 55 | 28 | 8 |
| Ireland | 11 | 44 | 39 | 6 |
| Australia | 9 | 80 | 0 | 11 |
| New Zealand | 12 | 74 | 0 | 14 |
| South Africa | 20 | 66 | 1 | 13 |
| India | 14 | 81 | 0 | 5 |

Takeaways:

- **"Car detailing" is the dominant general term everywhere**, including the US.
- **"Auto detailing" is mainly North American**.
- **"Valeting" matters in the UK and Ireland**.
- **"Mobile detailing" is a strong US and Canada segment**.

**Business-software terms** ("detailing software", "detailing crm", "detailing booking", "valeting software"), 5 years:

- "detailing software" leads in every market that has data. The UK is the only market where "valeting software" registers (5%).
- "detailing software" interest worldwide rose from 2 (2021) to 3.5 (2024), 11.8 (2025) and 35.4 (2026 average). This is a fast-growing category.
- The top related query for "detailing software" is **"auto detailing software"** (+80% rising).
- "missed call text back" rose from about 0 to 10.9 (2026). The top related query is "auto missed call text back".
- **"detailing booking app"** and **"detailing crm"** are very low volume (mostly below Trends' threshold).

**Owner-intent queries** around "detailing business" include "car detailing business", "mobile detailing business", "auto detailing business", "how to start a detailing business" and "google business profile" (rising). These are owners looking for growth and operations help. "How to start…" is early-stage founders, who are a weaker fit for a paid system.

## Market priority (estimate, from Trends and SERPs)

1. **United States and Canada.** Largest English software demand, strongest independent and mobile detailing scene, and most "missed call text back" interest. The existing texting FAQ is already US-aware.
2. **United Kingdom and Ireland.** Real demand, but different words ("valeting", "valeter", "enquiry"). A crowded local SaaS layer (DetailBook, Buff CRM, SmartBooker).
3. **Australia and New Zealand.** "Car detailing" dominant. Local booking SaaS (OneBookPlus, AppFlow, Trimsy).
4. **Others** (South Africa, UAE, India). Search interest exists but buyer fit and payment ability are unverified. **Don't target yet.**

Keep the core page internationally neutral. Don't create country pages until Search Console shows impressions from a country.

## Primary keyword cluster (home page)

**Detailing lead recovery and booking system.** The search intent is commercial and solution-aware, and the searchers are detailing business owners.

| Keyword | Intent | Volume / difficulty | Placement |
|---|---|---|---|
| auto detailing lead recovery / booking system | Commercial | Unknown / likely low | Title, H2 eyebrow, schema Service name |
| missed-call text back for detailers | Commercial, problem-aware | Unknown, rising (Trends) | Description, capability H3, FAQ |
| auto / car detailing booking automation | Commercial | Unknown | Body, FAQ answer |
| detailing lead follow-up, quote follow-up | Problem-aware | Unknown | Problem section, capabilities |

## Secondary commercial keywords

| Keyword | Intent | Volume | Fit | Page |
|---|---|---|---|---|
| auto detailing software | Commercial, software comparison | Rising fastest (Trends). Absolute unknown | Partial: OperantScale is a service, not SaaS | Home mentions only. Future comparison page |
| AI receptionist for auto detailing | Commercial | Unknown | Partial: it's text-first, not a voice receptionist. **Don't claim voice** | Future page only if a voice feature exists |
| detailing CRM | Commercial | Low | Partial | FAQ / future resource |
| mobile detailing booking system | Commercial | Unknown | Good | Future page |
| car detailing booking software (AU/UK) | Commercial | Unknown | Partial | Don't target yet |

## Problem-aware and long-tail

- how to stop missing calls while detailing
- detailing customers ghost after quote / how to follow up on a detailing quote
- automated text for missed calls (detailing)
- how to respond to detailing inquiries faster
- detailing quote request form (what to ask)

## Question-based queries (AEO), answered on the page

| Question | Where |
|---|---|
| What is a lead recovery system for an auto detailing business? | Home FAQ (added) |
| Is it for mobile detailers, detailing shops or ceramic coating studios? | Home FAQ (added) |
| Do you work with detailers outside the US? | Home FAQ (added) |
| Will customers feel like they're talking to a robot? / What if it quotes the wrong price? / Do I have to switch booking software? / Can I keep my number? | Home FAQ (existing) |
| How do I follow up on a detailing quote without being pushy? | Future resource |
| Does a detailing business need a CRM? | Future resource |

## Conversational and AI-search prompts to monitor

Check these by hand monthly in ChatGPT, Perplexity, Google AI Mode and Copilot. Record whether OperantScale is cited:

- "How can a mobile detailer stop losing leads from missed calls?"
- "Done-for-you lead follow-up for auto detailing businesses"
- "Best way to automate detailing quote follow-ups"
- "Alternatives to Urable or Jobber that set it up for you"

## International terminology map

| Concept | US / Canada | UK / Ireland | AU / NZ |
|---|---|---|---|
| The business | auto detailer, mobile detailer, detail shop | valeter, mobile valeter, detailer | car detailer, mobile detailer |
| Inquiry | inquiry | enquiry | enquiry |
| Ceramic coating | ceramic coating | ceramic coating | ceramic coating |
| Booking | booking, appointment | booking | booking |

The site uses US English. Don't localise the home page. If UK demand shows up in Search Console, one UK-language resource ("mobile valeting enquiries") is the right test, not a translated copy of the site.

## Keyword-to-page map

| Page | Primary cluster | Notes |
|---|---|---|
| `/` | Detailing lead recovery and booking system (+ missed-call text back, quote follow-up) | Done |
| `/contact` | Brand + "book a demo" | Navigational, no change |
| Future `/missed-call-text-back-for-detailers` | Missed-call text back | Only with original content (see roadmap) |
| Future `/resources/detailing-quote-follow-up` | Quote follow-up templates and timing | Informational, owner intent |
| Future `/compare/...` | Done-for-you vs detailing software | Only once the offer and pricing model are stable |

## Competitor observations

- SaaS sites (Urable, AutoDetailCRM, Jobber) win "software" queries with feature pages, comparisons and many industry pages. A one-page site can't match that and shouldn't try.
- AutoDetailCRM and several agencies push "AI receptionist" (voice). OperantScale's honest differentiator is done-for-you, detailing-specific, and working with the tools the owner already has.
- UK and AU results are dominated by local SaaS with local language.
- Several ranking pages are practical templates (for example, autohustl's missed-call and follow-up text scripts). This shows strong demand for **useful, specific how-to content**, which is the best organic entry point for a new domain.
