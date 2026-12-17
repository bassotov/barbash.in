import { ABOUT, EMAIL, NAME, NEWSLETTER, PAGES, PRODUCTS, PROFILES, SITE, UPDATED, WORK } from "@/content/profile";
import { formatDate, getPosts } from "@/lib/newsletter";

export const dynamic = "force-static";
// New issues of the newsletter join the list within the hour.
export const revalidate = 3600;

const item = ({ name, href, about }: { name: string; href: string; about: string }) => `- [${name}](${href}): ${about}`;

/** The site in one plain file, in the format of https://llmstxt.org. */
export async function GET() {
  const posts = await getPosts();
  const text = `# ${NAME}

> ${ABOUT}

Based in London. Contact: ${EMAIL}. Last updated: ${UPDATED}.

## Work at BCG X

${Object.values(WORK).map(item).join("\n")}

## Products

${Object.values(PRODUCTS).map(item).join("\n")}

## Writing

${item(NEWSLETTER)}

### Issues of ${NEWSLETTER.name}, newest first

${posts.map(({ path, title, about, date }) => `- [${title}](${SITE}${path}) (${formatDate(date)}): ${about}`).join("\n")}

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
- [Instagram](${PROFILES.instagram})
- [Spotify](${PROFILES.spotify})
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
