# OperantScale SEO, AEO and GEO Audit

Date: 8 December 2026. Site: https://operantscale.com. Code: `operantscale/agency-operations-partner` (main at `8eee842`, which matches the production asset hashes).

Every finding below is labelled:

- **Verified**: checked directly (rendered HTML, a local production build, Lighthouse, a search query).
- **Estimate**: a judgement from evidence, not a measurement.
- **Needs account access**: can't be checked without Search Console, GA4 or Bing Webmaster Tools.

## 1. Executive summary

The site started from a good base. It is server-rendered, indexable, has a canonical URL, a sitemap and robots file, sensible metadata and honest positioning (no fake testimonials). The real problems were smaller and more specific:

1. **The H1 read wrong to search engines** (verified). The rendered H1 text was `Answer everyinquiry.inquiry.Book moredetailing jobs.`: no spaces between lines, and the word "inquiry." appeared twice (once for screen readers, once visually).
2. **FAQ answers were not in the HTML** (verified). The Radix accordion only mounts an answer when it is opened, so crawlers saw nine questions with no answers. The FAQPage JSON-LD contained answers that weren't in the page content.
3. **The social share image didn't work** (verified). `og:image` was an SVG. Facebook, LinkedIn and X don't render SVG share images. The SVG also embedded the logo through an external reference, which doesn't load when the SVG is used as an image, and the logo is navy on a navy background. Even where SVG is supported, the logo box came out empty.
4. **Third-party Google Fonts blocked rendering** (verified in lab). It was the largest render-blocking request: about 785 ms of estimated savings on mobile.
5. **The title targeted the brand, not the search** (estimate). "OperantScale | …" leads with a name that nobody searches for yet. Category terms like "auto detailing software" are rising (see the keyword strategy).
6. **Search engines still show the old positioning** (verified in one third-party index). A `site:operantscale.com` search returned the title "OperantScale | Detailing Websites & Inquiry Workflows", which is the previous positioning. Google may also hold a stale version. This needs a recrawl request in Search Console.
7. **No Search Console, GA4 or Bing data was available to this audit** (needs account access). Indexing status, queries, CTR and conversions could not be verified.

## 2. Website assessment

| Item | Finding | Status |
|---|---|---|
| Framework | TanStack Start (React 19, Vite 8), Nitro `vercel` preset, deployed on Vercel | Verified |
| Rendering | SSR. Headline, problem, system, capabilities and footer content are in the initial HTML | Verified |
| Routes | `/`, `/contact`, `/privacy`, `/terms`, plus a 404 that returns status 404 | Verified (local build) |
| Conversion | "Book a Free Demo" goes to `/contact`, a form that saves to Supabase then emails through Resend | Verified (code) |
| Analytics | GA4 `G-HLKG9LVVNN` through gtag with manual page views, plus Vercel Analytics and Speed Insights. Events: `cta_click`, `contact_page_view`, `form_start`, `form_submit`, `form_success`, `email_click`, `linkedin_click`, `demo_interaction` | Verified (code) |

## 3. Technical SEO

| Check | Finding | Status |
|---|---|---|
| HTTP status, HTTPS | Home returns 200 over HTTPS (through Firecrawl; this sandbox's proxy blocks the domain directly) | Verified |
| www vs non-www redirect | Couldn't test from the sandbox. The canonical is `https://operantscale.com/` on every page | Needs checking from a normal network |
| Canonical | Self-referencing canonical on `/`, `/contact`, `/privacy` and `/terms` | Verified |
| Robots meta | `index,follow,max-image-preview:large` | Verified |
| robots.txt | `Allow: /`, sitemap declared. Doesn't block CSS, JS or AI crawlers | Verified |
| sitemap.xml | 4 canonical URLs, no lastmod. Fine for a 4-page site | Verified |
| JS rendering | Core copy is SSR. **FAQ answers, workflow steps 2–5 and non-active dashboard tabs only exist after interaction** | Verified |
| Headings | One H1 (text was broken, see summary). Logical H2 per section, H3 per card | Verified |
| Images | Header logo was an 863×289 PNG (45 KB) shown at about 216 px. Screenshots are 1600 px JPEGs, lazy-loaded with width and height set. Alt text is descriptive and accurate | Verified |
| Open Graph and X cards | Complete, but with an SVG image (broken on social platforms) | Verified |
| Favicons and manifest | SVG, PNG, ICO and Apple touch icons plus a web manifest | Verified |
| Mixed content | None found. All assets are same-origin or HTTPS | Verified |
| Hydration | React error #418 (hydration mismatch) appears on the home page in **both** the original and updated builds. It existed before this work. It isn't an SEO blocker, but it's worth fixing | Verified |

## 4. Indexing and Search Console

**Needs account access.** No Search Console, GA4 or Bing Webmaster Tools connector or credentials were available in this session. Not verified: whether the homepage is in Google's index, coverage, queries, CTR, position, countries, devices, manual actions, or CWV field data.

Indirect evidence: a third-party search index (`site:operantscale.com`) returns only the homepage, under the **old** title. The brand query "OperantScale" returns mostly Instagram posts. On Instagram the profile is named "Operant Scale" (two words), which is inconsistent with the site.

## 5. Performance (lab only, local production build, Lighthouse 12)

These are lab results on a local `vite preview` server, which has no Vercel compression or CDN caching. They are not CrUX field data. PageSpeed Insights' shared API quota was exhausted, so PSI was not run.

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| Performance | 89 | 98 | 98 | 100 |
| FCP | 3.0 s | 1.8 s | 0.8 s | 0.5 s |
| LCP | 3.0 s | 2.1 s | 1.0 s | 0.6 s |
| TBT | 30 ms | 50 ms | 0 ms | 0 ms |
| CLS | 0 | 0 | 0.001 | 0 |
| Transfer | 418 KiB | 395 KiB | 418 KiB | 395 KiB |
| Accessibility / Best practices / SEO | 100 / 96 / 100 | 100 / 96 / 100 | 97 / 96 / 100 | 100 / 96 / 100 |

Bottlenecks found:

- The Google Fonts CSS was render-blocking (fixed by self-hosting).
- The demo poster was preloaded even though it sits far below the fold (fixed).
- The logo was oversized (fixed).
- About 42 KiB of unused JS in the main bundle (framework and motion). Not changed.
- The best-practices score of 96 comes from console errors: blocked third-party scripts in the sandbox and the pre-existing hydration error.

INP can't be measured in the lab. TBT is very low, so INP risk is low (estimate).

## 6. On-page

- **Title** (before): "OperantScale | Lead Recovery & Booking for Auto Detailers", 58 characters. Clear, but brand-first, and it doesn't use the "system" or "software"-type category language owners search with.
- **Description**: accurate, but no call to action, and it doesn't cover "car detailing" (the dominant term outside the US) or "missed-call text back".
- **Copy**: strong, specific and audience-correct (detailer language: pet hair, coating cure, water and power). There is no keyword stuffing.
- **Gaps**:
  - No plain-language definition of what a "lead recovery system" is.
  - Nothing saying who it's for beyond "independent detailers".
  - Nothing on international availability.

## 7. AEO and GEO

- Google's current guidance (Search Central, "Optimizing your website for generative AI features", updated 2026) says no special files or markup are needed for AI Overviews or AI Mode. It also says llms.txt is not used by Google Search. What matters is that content is crawlable, indexable, clearly organised and genuinely useful.
- The biggest AEO issue was that answers were hidden from the HTML (FAQ). Close behind was the missing direct "what is it / who is it for" answers.
- The entity was consistent (name, email, Instagram) but thin. There was no alternate name, no contact point and no Service entity.

## 8. Structured data (before)

- `Organization` (every page): name, url, email, description, logo (URL string) and `sameAs` Instagram. Valid.
- `WebSite` (home): no `@id`, and only partly linked to Organization.
- `FAQPage` (home): valid schema, but its answers weren't visible in the HTML. **Google retired FAQ rich results on 7 May 2026**, so FAQPage now does nothing visible in Google. It is still valid schema.org markup and harmless.
- Missing: `Service` (the actual offer), `WebPage`, `VideoObject` for the captioned walkthrough.
- LocalBusiness is correctly **absent**. There is no physical location to describe.

## 9. Trust and E-E-A-T

Strengths (verified):

- A transparent "No wall of logos. A working demo instead." section.
- The Precision Toronto project is described with "no performance results are implied".
- Sample data is labelled everywhere.
- Privacy and Terms pages exist.
- A real, visible email address.

Gaps:

- No founder or about information. There's no name or face behind the business; only the email local-part "sabeeh" hints at a person.
- No LinkedIn or company profile.
- The brand name differs between Instagram ("Operant Scale") and the site ("OperantScale").
- No country or legal entity information.

The texting FAQ mentions US carrier registration, which is accurate but US-specific.

## 10. Competitor and SERP snapshot (verified from live searches, 8 Dec 2026)

| Type | Examples | What they rank with |
|---|---|---|
| Detailing software (self-serve SaaS) | Urable, AutoDetailCRM, OrbisX, DetailPilot, QuoteIQ, Mobile Tech RX, Fieldd, Bookedin, Jobber (industry page) | "auto detailing software", "CRM", "booking software". Feature pages, comparison posts ("best CRM for auto detailing"), free trials, prices from about $39/month |
| UK-specific | DetailBook (via autotidy.co.uk), Buff CRM, SmartBooker | "valeting", "mobile valeters", "booking system" |
| Australia-specific | OneBookPlus, AppFlow, Trimsy, Octopus Pro | "car detailing booking software", deposits, travel areas |
| AI receptionist and done-for-you agencies | AutoDetailCRM AI Receptionist, SentraVoice, Kingdom Kode, Flow Source Marketing, generic missed-call text-back agencies | "AI receptionist for auto detailing", "missed call text back for detailers" |

Gap OperantScale can own honestly: **done-for-you, detailing-specific lead recovery that sits on top of the tools the owner already uses**. SaaS competitors sell another app to learn, and generic agencies aren't detailing-specific. OperantScale can't compete head-on for "auto detailing software" with a single landing page and no domain authority (estimate).

## 11. Prioritised recommendations

| Priority | Recommendation | Status |
|---|---|---|
| P0 | Request indexing of `/` in Search Console after deploy so the old "Detailing Websites" title is replaced. Submit the sitemap in Google and Bing | Needs account access |
| P1 | Fix the H1 text, render FAQ answers in the HTML, use a PNG social image, keyword-led title and description | Implemented |
| P2 | Connected JSON-LD graph (Organization, WebSite, WebPage, Service, VideoObject, FAQPage), answer-first FAQ additions, llms.txt | Implemented |
| P3 | Self-host fonts, smaller logo, remove the below-fold preload | Implemented |
| P3 | Fix the pre-existing hydration error #418. Put workflow step bodies in the HTML | Not done (see implementation report) |
| P3 | Mark `form_success` as a key event in GA4 | Needs account access |
| P4 | Founder/about section, LinkedIn page, consistent brand name, 2–3 deep resource pages (see roadmap) | Recommended |
