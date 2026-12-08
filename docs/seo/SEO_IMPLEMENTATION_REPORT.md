# OperantScale SEO Implementation Report

Date: 8 December 2026. Branch: `claude/seo-aeo-geo-optimization`. **Nothing is deployed.** The changes go live only when the PR is merged and Vercel deploys main.

## Changes implemented

### 1. Metadata (P1)

| Field | Before | After |
|---|---|---|
| Home title | OperantScale \| Lead Recovery & Booking for Auto Detailers | Auto Detailing Lead Recovery & Booking System \| OperantScale (60 chars) |
| Home description | OperantScale sets up and runs a lead recovery and booking system for independent auto detailers: instant replies, answered questions, follow-ups and booked jobs. | Done-for-you lead recovery for auto and car detailers: missed-call text back, instant replies, quote follow-ups and online booking. Book a free demo. (148 chars) |
| og:image / twitter:image | `/og-image.svg` (not rendered by Facebook, LinkedIn or X; empty logo box) | `/og-image.png`, 1200×630, same design with a light logo that actually renders, plus `og:image:type`, width, height and alt |
| Contact, Privacy, Terms | SVG image | Same shared PNG image tags through `getShareImageMeta()` |

Files: `src/lib/seo.ts`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routes/contact.tsx`, `src/routes/privacy.tsx`, `src/routes/terms.tsx`, `public/og-image.png`.

### 2. H1 text (P1)

The rendered H1 text changed from `Answer everyinquiry.inquiry.Book moredetailing jobs.` to `Answer every inquiry. Book more detailing jobs.`

- `LineReveal` now puts a space between lines in the DOM. This has no visual effect.
- `ChannelWord` no longer renders a duplicate screen-reader copy of "inquiry.". The visible cycling word is now exposed to assistive tech, and the progress bar stays `aria-hidden`. The trade-off: a screen reader reads whichever word is showing ("Answer every missed call.") instead of always "inquiry.". The meaning is the same.

Files: `src/components/site/motion.tsx`.

### 3. FAQ answers in the HTML, plus AEO content (P1/P2)

- `AccordionContent` uses `forceMount`, so every answer is in the server-rendered HTML.
- In CSS, closed panels are `height: 0; visibility: hidden`. They stay out of the tab order and away from screen readers, and the open and close animation is kept (`src/styles.css`).
- Three answer-first questions were added after "What happens on the free demo?":
  - What is a lead recovery system for an auto detailing business?
  - Is it for mobile detailers, detailing shops or ceramic coating studios?
  - Do you work with detailers outside the US?

  Each answer is based only on facts already on the site, with no new claims.

### 4. Structured data (P2)

- **Root (every page): `Organization`**, with `alternateName` "Operant Scale" (matches Instagram), a logo `ImageObject`, a `ContactPoint` (sales, email, contact URL, English) and `sameAs` Instagram.
- **Home: one `@graph`**:
  - `WebSite` (`#website`)
  - `WebPage` (`#webpage`, `about` → Service, `video` → VideoObject)
  - `Service` ("Detailing Lead Recovery & Booking System", provider → Organization, a `BusinessAudience` for independent detailing businesses, and an `OfferCatalog` of the 8 capabilities on the page; **no prices, ratings or areas**)
  - `VideoObject` for the 44-second captioned walkthrough (`uploadDate` 2026-12-03 from the commit that added it, `duration` PT44S from ffprobe)
  - `FAQPage` (now matches the visible content)
- **Deliberately not added**: LocalBusiness (no premises), Person (no public founder profile on the site), AggregateRating or Review (none exist), SoftwareApplication or Product (it's a done-for-you service).
- **Validation**: JSON parses, and every `@id` reference resolves inside the page. Google's Rich Results Test and validator.schema.org weren't reachable from this sandbox, so **run both after deploy**. FAQ rich results were retired by Google on 7 May 2026, so no FAQ rich result is expected.

### 5. Performance (P3)

- **Self-hosted fonts.** Geist, Geist Mono and Newsreader are now served from `/fonts` (latin and latin-ext woff2, the same files Google Fonts serves, OFL licence). The render-blocking Google Fonts stylesheet and preconnects are removed, and `geist-latin.woff2` is preloaded.
- **Logo.** The header and footer logo is now `/operantscale-logo.webp` at 432×145, 6.7 KB, down from a 45 KB 863×289 PNG. The PNG stays for the schema logo.
- **Preload.** Removed the `preload` of `/demo/poster.jpg`, which is far below the fold. The video still uses it as its poster.

### 6. llms.txt (P2, optional)

`public/llms.txt` is a short factual summary and page list. **Google Search states it doesn't use llms.txt**, and there is no evidence that major AI search products do. It's harmless and costs almost nothing to maintain. Update it if pages are added.

### 7. Formatting

`privacy.tsx` and `terms.tsx` were reformatted with Prettier. `npm run lint` had 89 errors on main, all Prettier formatting in those two files. It now has 0.

## Tests performed

| Test | Result |
|---|---|
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Pass (0 errors; was 89 on main) |
| `npm run build` | Pass |
| Routes `/`, `/contact`, `/privacy`, `/terms`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/og-image.png` | 200; unknown route returns 404 |
| Rendered head | One title, description, canonical, OG and X tags, PNG image |
| JSON-LD | 2 blocks (Organization; graph of WebSite, WebPage, Service, VideoObject and FAQPage), valid JSON |
| H1 textContent | "Answer every inquiry. Book more detailing jobs." |
| FAQ | All 12 answers in the initial HTML. Closed panel height 0 and hidden; opens to full height and visible; closes again (Playwright) |
| Contact page | Form renders with 8 fields; title unchanged. The form wasn't submitted (it would write to production Supabase and send email) |
| Visual comparison | Desktop 1440 px and iPhone 13 screenshots of hero and FAQ: identical layout and fonts apart from the new FAQ rows |
| Fonts | Geist 400/500 and Geist Mono load from `/fonts` |
| Analytics | GA4 snippet and events unchanged; no new events, so no duplicates |
| Lighthouse (lab, local) | Mobile performance 89 → 98 (FCP 3.0 → 1.8 s, LCP 3.0 → 2.1 s). Desktop 98 → 100. SEO 100. Accessibility 100 |

The local server has no Vercel compression or CDN, and this is lab data, not field (CrUX) data. A better Lighthouse score doesn't guarantee better rankings.

## Outstanding issues

1. **Hydration error #418** on the home page. It exists on main too. Probably a server/client difference (for example `useReducedMotion` or a time-based value). Worth a separate fix.
2. **Workflow steps 2–5 and the dashboard tabs** only show the active item in the HTML. Their content is mostly repeated in the Capabilities section, so this was left alone to avoid touching the animation.
3. **About 42 KiB of unused JS** in the main bundle (router and motion). Not changed.
4. `public/og-image.svg` and `public/Website logo.png` are no longer referenced. They were kept to avoid deleting assets you may use elsewhere.
5. **Needs your accounts**: Search Console (verify the property, submit the sitemap, request indexing of `/`), Bing Webmaster Tools (import from GSC), GA4 (mark `form_success` as a key event), Rich Results Test, and PageSpeed Insights on production after deploy.
