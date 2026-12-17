import { ABOUT, EMAIL, NAME, NEWSLETTER, PAGES, PRODUCTS, PROFILES, SITE, UPDATED, WORK } from "@/content/profile";

export const dynamic = "force-static";

const item = ({ name, href, about }: { name: string; href: string; about: string }) => `- [${name}](${href}): ${about}`;

/** The site in one plain file, in the format of https://llmstxt.org. */
export function GET() {
  const text = `# ${NAME}

> ${ABOUT}

Based in London. Contact: ${EMAIL}. Last updated: ${UPDATED}.

## Work at BCG X

${Object.values(WORK).map(item).join("\n")}

## Products

${Object.values(PRODUCTS).map(item).join("\n")}

## Writing

${item(NEWSLETTER)}

## Pages on this site

${Object.values(PAGES)
  .map(({ path, title, about }) => `- [${title}](${SITE}${path === "/" ? "" : path}): ${about}`)
  .join("\n")}

## Profiles

- [LinkedIn](${PROFILES.linkedin})
- [X](${PROFILES.x})
- [GitHub](${PROFILES.github})
- [YouTube](${PROFILES.youtube})
- [Telegram](${PROFILES.telegram})
- [Spotify](${PROFILES.spotify})
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
