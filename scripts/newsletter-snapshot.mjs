// Refreshes the copy of the newsletter that a build falls back to when beehiiv is down. Run it with the key loaded:
//   agent-secrets run BEEHIIV_API_KEY -- node scripts/newsletter-snapshot.mjs
import { writeFile } from "node:fs/promises";

const POSTS_URL =
  "https://api.beehiiv.com/v2/publications/pub_2d8d8e2c-5fe6-48ac-9a22-c026a8a7ab44/posts" +
  "?status=confirmed&limit=100&order_by=publish_date&direction=desc&expand=free_rss_content";

// The ones lib/newsletter.ts reads (BeehiivPost).
const FIELDS = [
  "slug",
  "title",
  "subtitle",
  "status",
  "audience",
  "platform",
  "hidden_from_feed",
  "publish_date",
  "displayed_date",
  "thumbnail_url",
  "meta_default_title",
  "meta_default_description",
];

if (!process.env.BEEHIIV_API_KEY) throw new Error("BEEHIIV_API_KEY is not set");
const res = await fetch(POSTS_URL, { headers: { Authorization: `Bearer ${process.env.BEEHIIV_API_KEY}` } });
if (res.status !== 200) throw new Error(`beehiiv responded ${res.status}`);

const { data } = await res.json();
// The repo is public: nothing still waiting to be sent, and nothing for paying readers, goes in.
const posts = data
  .filter((post) => post.publish_date && post.publish_date * 1000 <= Date.now() && post.audience !== "premium")
  .map((post) => ({
    ...Object.fromEntries(FIELDS.map((field) => [field, post[field] ?? null])),
    content: { free: { rss: post.content.free.rss.replace(/<style[\s\S]*?<\/style>/g, "") } },
  }));
if (posts.length === 0) throw new Error("beehiiv sent no published posts");

const file = new URL("../src/content/newsletter-snapshot.json", import.meta.url);
await writeFile(file, JSON.stringify(posts, null, 1) + "\n");
console.log(`${posts.length} issues saved to src/content/newsletter-snapshot.json`);
