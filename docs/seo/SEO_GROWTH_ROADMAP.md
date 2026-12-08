# OperantScale Organic Growth Roadmap

Date: 8 December 2026. Assumes one person, no budget for paid tools, and a new domain with almost no authority.

## Realistic expectations

A single landing page on a new domain won't rank for "auto detailing software" against Jobber, Urable and others within 30 days. The organic wins in the next quarter are:

1. Being indexed with the **right** title and description.
2. Owning the brand query.
3. Long-tail, problem-aware queries from a few genuinely useful resources.
4. Mentions in places detailers already read (communities, directories), which also feed AI answers.

## 30-day action plan

| Week | Action | Owner | Why |
|---|---|---|---|
| 1 | Merge the PR and let Vercel deploy. Check the production `og:image` with LinkedIn Post Inspector and the Facebook Sharing Debugger | You | Confirms the social card works |
| 1 | Verify the Search Console domain property. Submit `sitemap.xml`. Use URL Inspection → Request indexing for `/` | You | Replaces the stale "Detailing Websites & Inquiry Workflows" listing |
| 1 | Bing Webmaster Tools: import from Search Console, then submit the sitemap | You | Bing feeds Copilot and some other AI answers |
| 1 | GA4: mark `form_success` as a key event. Optionally mark `cta_click` with `cta_name=book_free_demo` as a secondary one. Check that Organic Search sessions to `/contact` are visible | You | Measures demo requests from organic traffic |
| 1 | Run the Rich Results Test and validator.schema.org on production | You | Validates the new JSON-LD |
| 1 | Make the brand name consistent: "OperantScale" on Instagram's display name and bio link, and on any new profiles | You | Gives search engines and LLMs one clear entity |
| 2 | Create a LinkedIn company page and add it to `sameAs` in `src/lib/seo.ts` | You + code | Second authoritative profile for the entity |
| 2 | Add a short founder note (name, role, why detailing, the Precision Toronto build) to the Why section or a small `/about` page. Add `founder` (Person) schema only once it's visible on the site | Code | E-E-A-T: a real person behind the offer |
| 2–3 | Publish resource 1 (below) | You + code | First long-tail entry point |
| 3–4 | Publish resource 2. Share both in communities where it's allowed | You | Links and mentions from people who need the content |
| 4 | Review GSC queries and pages. Note impressions by country. Decide whether a UK-language resource is worth testing | You | Let data choose the next market |

## Content opportunities (at most 3 in the first quarter)

| # | Topic | Intent | Keyword cluster | Format | Regions |
|---|---|---|---|---|---|
| 1 | **Missed-call text back for detailers: what to send, when, and what to ask** (with copy-ready scripts for mobile, shop and coating inquiries) | Problem-aware → commercial | missed call text back for detailers, missed call text auto detailing | Guide plus templates page, linking to the home page | Global (US-first wording) |
| 2 | **How to follow up on a detailing quote without being pushy** (timing, 3–4 example messages, when to stop) | Problem-aware | detailing quote follow up, customers ghost after quote | Guide plus templates | Global |
| 3 | **What to ask before quoting a detail** (vehicle, size, condition, photos, mobile water and power) | Informational, owner intent | detailing quote form questions, detailing intake form | Checklist plus downloadable form | Global |

Rules:

- Use original examples from the system's real workflow.
- No statistics you can't source.
- No AI-padded articles.
- No city or country pages.

## Backlink and mention opportunities (relevant and legitimate only)

| Source | Action |
|---|---|
| r/AutoDetailing, r/Detailing, detailing Facebook groups | Answer missed-call and follow-up questions with real help. Link a resource only where the rules allow it. Don't post spam |
| Detailing podcasts and YouTube (business-side channels) | Offer a short segment on lead follow-up mechanics, built on real demo material |
| Software directories (Capterra/GetApp, G2, alternativeTo, Slashdot "auto detailing software") | **Only list when it's accurate**: these are for software products. If OperantScale stays a service, choose agency/service categories or skip them |
| Clutch / GoodFirms (agency directories) | A free agency listing is accurate for a done-for-you service |
| Instagram (existing) | Keep linking to the site. Turn the strongest posts into the resource pages above |
| Partnerships | Coating brands' installer networks, detailing trainers and suppliers: offer the intake checklist as a co-branded free resource |

Don't do any of the following:

- Buy links.
- Make mass directory submissions.
- Create fake local listings or Google Business Profiles in countries without a real presence.
- Post testimonials before you have real ones.

## Authority-building priorities

1. A real founder identity on the site and on LinkedIn.
2. The first real client. With written permission, publish a factual case study (scope, setup, what changed), adding numbers only when they're measured.
3. The 2–3 resources above, kept up to date.
4. Consistent name, email and profiles everywhere.

## Search Console monitoring (monthly)

- **Pages → Indexed**: `/`, `/contact`, `/privacy`, `/terms`. Confirm that `/` shows the new title.
- **Performance**: brand vs non-brand queries; CTR of the home page; countries (check US, CA, UK, IE, AU, NZ).
- Queries with impressions but CTR under 2% → test the title or description.
- Queries at positions 8–20 → strengthen the matching section or resource.

## Organic conversion tracking

The existing events cover the funnel: `cta_click` → `contact_page_view` → `form_start` → `form_submit` → `form_success`. In GA4:

1. Mark `form_success` as a key event.
2. Build an exploration: Session default channel group = Organic Search → funnel of those events.
3. Compare landing pages once resources exist.

No code changes are needed.

## International growth

- **Now**: one English, US-spelled page for everyone.
- **When GSC shows UK or IE impressions**: test one UK-language resource ("mobile valeting enquiries", "missed-call text back for valeters"). No hreflang until there are real localised pages.
- **AU/NZ**: "car detailing" wording is already covered by the description and copy. Watch the GSC country report before doing anything else.
- Texting rules differ by country. Before selling outside the US, write accurate country notes for the FAQ, such as UK and AU sender ID rules.
