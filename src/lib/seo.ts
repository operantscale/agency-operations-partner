export const siteConfig = {
  companyName: "OperantScale",
  domain: "https://operantscale.com",
  email: "sabeeh@operantscale.com",
  ogImage: "/og-image.svg",
  ogImageAlt: "OperantScale lead recovery and booking systems for auto detailers",
  social: {
    instagram: "https://www.instagram.com/operantscale/",
  },
} as const;

export const defaultPageTitle = `${siteConfig.companyName} | Lead Recovery & Booking for Auto Detailers`;
export const defaultPageDescription =
  "OperantScale sets up and runs a lead recovery and booking system for independent auto detailers: instant replies, answered questions, follow-ups and booked jobs.";

export function getCanonicalUrl(path = "/") {
  return new URL(path, siteConfig.domain).toString();
}

export function getAbsoluteImageUrl(path: string = siteConfig.ogImage) {
  return new URL(path, siteConfig.domain).toString();
}

export function getOrganizationSchema() {
  const sameAs = [siteConfig.social.instagram];

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.domain}/#organization`,
    name: siteConfig.companyName,
    url: siteConfig.domain,
    email: siteConfig.email,
    description: defaultPageDescription,
    logo: getAbsoluteImageUrl("/operantscale-logo.png"),
    sameAs,
  };
}
