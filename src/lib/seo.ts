export const siteConfig = {
  companyName: "OperantScale",
  /** How the name is also written, e.g. on Instagram. */
  alternateName: "Operant Scale",
  domain: "https://operantscale.com",
  email: "sabeeh@operantscale.com",
  /** Social platforms do not render SVG share images, so this must stay a PNG or JPEG. */
  ogImage: "/og-image.png",
  ogImageType: "image/png",
  ogImageAlt: "OperantScale: detailing lead recovery and booking systems",
  logo: "/operantscale-logo.png",
  social: {
    instagram: "https://www.instagram.com/operantscale/",
  },
} as const;

export const defaultPageTitle = "Auto Detailing Lead Recovery & Booking System | OperantScale";
export const defaultPageDescription =
  "Done-for-you lead recovery for auto and car detailers: missed-call text back, instant replies, quote follow-ups and online booking. Book a free demo.";

/** Plain description of the business, used in structured data (no call to action). */
export const organizationDescription =
  "OperantScale sets up and runs a lead recovery and booking system for independent auto detailing businesses, including mobile detailers, detailing shops and ceramic coating studios: instant replies to calls, texts, forms and DMs, answered questions, quote follow-ups and booked appointments.";

export const ORGANIZATION_ID = `${siteConfig.domain}/#organization`;
export const WEBSITE_ID = `${siteConfig.domain}/#website`;

export function getCanonicalUrl(path = "/") {
  return new URL(path, siteConfig.domain).toString();
}

export function getAbsoluteImageUrl(path: string = siteConfig.ogImage) {
  return new URL(path, siteConfig.domain).toString();
}

/** Open Graph and X image tags shared by every page. */
export function getShareImageMeta(alt: string = siteConfig.ogImageAlt) {
  const image = getAbsoluteImageUrl();
  return [
    { property: "og:image", content: image },
    { property: "og:image:type", content: siteConfig.ogImageType },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: alt },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: alt },
  ];
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.companyName,
    alternateName: siteConfig.alternateName,
    url: getCanonicalUrl("/"),
    email: siteConfig.email,
    description: organizationDescription,
    logo: {
      "@type": "ImageObject",
      url: getAbsoluteImageUrl(siteConfig.logo),
      width: 863,
      height: 289,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: siteConfig.email,
      url: getCanonicalUrl("/contact"),
      availableLanguage: "English",
    },
    sameAs: [siteConfig.social.instagram],
  };
}
