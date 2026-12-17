import type { Metadata } from "next";
import { ABOUT, EMAIL, NAME, NEWSLETTER, PAGES, PRODUCTS, PROFILES, SITE, UPDATED } from "@/content/profile";

type Page = { path: string; title: string; about: string };

/** Next replaces openGraph and twitter as a whole instead of merging them, so every page needs the full set. */
export function pageMetadata({ path, title, about }: Page, image: string, alt: string): Metadata {
  const url = path === "/" ? SITE : SITE + path;
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt }];
  return {
    title: { absolute: title.includes(NAME) ? title : `${title} | ${NAME}` },
    description: about,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_GB", siteName: NAME, url, title, description: about, images },
    twitter: { card: "summary_large_image", creator: "@pasha_barbashin", title, description: about, images },
  };
}

const PERSON = { "@id": `${SITE}/#pasha` };

export const homeGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: NAME, inLanguage: "en", publisher: PERSON },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}/#page`,
      url: SITE,
      name: PAGES.home.title,
      isPartOf: { "@id": `${SITE}/#site` },
      dateModified: UPDATED,
      mainEntity: PERSON,
    },
    {
      "@type": "Person",
      ...PERSON,
      name: NAME,
      url: SITE,
      image: `${SITE}/pic.jpg`,
      description: ABOUT,
      email: `mailto:${EMAIL}`,
      jobTitle: "AI Strategy & Portfolio",
      worksFor: { "@type": "Organization", name: "BCG X", url: "https://www.bcg.com/x" },
      homeLocation: { "@type": "City", name: "London" },
      knowsAbout: ["AI strategy", "AI agents", "Health apps", "Productivity apps", "Claude Code"],
      sameAs: Object.values(PROFILES),
    },
    ...Object.values(PRODUCTS).map(({ name, href, about, category, system }) => ({
      "@type": "SoftwareApplication",
      name,
      url: href,
      description: about,
      applicationCategory: category,
      operatingSystem: system,
      creator: PERSON,
    })),
    {
      "@type": "Periodical",
      "@id": `${NEWSLETTER.href}#periodical`,
      name: NEWSLETTER.name,
      url: NEWSLETTER.href,
      description: NEWSLETTER.about,
      author: PERSON,
      sameAs: [NEWSLETTER.beehiiv],
    },
  ],
};

const AUTHOR = { "@type": "Person", ...PERSON, name: NAME, url: SITE };

type Issue = { path: string; metaTitle: string; about: string; date: Date; image?: string };

/** An issue of the newsletter. Its share card is the thumbnail set in beehiiv. */
export function issueMetadata({ path, metaTitle, about, date, image }: Issue): Metadata {
  const url = SITE + path;
  const images = image ? [{ url: image, width: 1200, height: 630, alt: metaTitle }] : [{ url: "/og/newsletter.jpg", width: 1200, height: 630, alt: NEWSLETTER.name }];
  return {
    title: { absolute: `${metaTitle} | ${NEWSLETTER.name}` },
    description: about,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "en_GB",
      siteName: NAME,
      url,
      title: metaTitle,
      description: about,
      images,
      publishedTime: date.toISOString(),
      authors: [SITE],
    },
    twitter: { card: "summary_large_image", creator: "@pasha_barbashin", title: metaTitle, description: about, images },
  };
}

export const issueGraph = ({ path, metaTitle, about, date, image }: Issue) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: metaTitle,
  description: about,
  url: SITE + path,
  mainEntityOfPage: SITE + path,
  ...(image && { image }),
  datePublished: date.toISOString(),
  inLanguage: "en",
  author: AUTHOR,
  isPartOf: { "@type": "Periodical", "@id": `${NEWSLETTER.href}#periodical`, name: NEWSLETTER.name, url: NEWSLETTER.href },
});

export const libraryGraph = (issues: { path: string; title: string; date: Date }[]) => ({
  "@context": "https://schema.org",
  "@type": "Blog",
  "@id": `${NEWSLETTER.href}#periodical`,
  name: NEWSLETTER.name,
  url: NEWSLETTER.href,
  description: NEWSLETTER.about,
  inLanguage: "en",
  author: AUTHOR,
  sameAs: [NEWSLETTER.beehiiv],
  blogPost: issues.map(({ path, title, date }) => ({
    "@type": "BlogPosting",
    headline: title,
    url: SITE + path,
    datePublished: date.toISOString(),
  })),
});

export const articleGraph = ({ path, title, about }: Page, image: string) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: title,
  description: about,
  url: SITE + path,
  mainEntityOfPage: SITE + path,
  image: `${SITE}/og/${image}.jpg`,
  dateModified: UPDATED,
  inLanguage: "en",
  // Spelled out, because a page is often read without the homepage that defines the @id.
  author: AUTHOR,
});
