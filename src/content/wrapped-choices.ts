/** What people choose from on /wrapped-skill, and the invented numbers the demo board shows for it. */

/** `brings` are the ideas a service puts on the board. Logos: wrapped-logos.json, from simpleicons.org.
 *  Not from there: Garmin's triangle (theirs is the word), the W of WHOOP, and Apple Health, drawn after its icon. */
export const SERVICES = [
  { id: "spotify", name: "Spotify", brings: ["fan", "artists"] },
  { id: "applemusic", name: "Apple Music", brings: ["artists"] },
  { id: "whoop", name: "WHOOP", brings: ["age", "record"] },
  { id: "strava", name: "Strava", brings: ["workouts"] },
  { id: "garmin", name: "Garmin", brings: ["workouts"] },
  { id: "applehealth", name: "Apple Health", brings: ["steps"] },
  { id: "claude", name: "Claude", brings: ["ai"] },
  { id: "openai", name: "ChatGPT", brings: ["ai"] },
  { id: "googlegemini", name: "Gemini", brings: ["ai"] },
  { id: "cursor", name: "Cursor", brings: ["ai"] },
  { id: "github", name: "GitHub", brings: ["commits"] },
  { id: "stripe", name: "Stripe", brings: ["earned"] },
  { id: "linkedin", name: "LinkedIn", brings: ["followers"] },
  { id: "x", name: "X", brings: ["followers"] },
  { id: "instagram", name: "Instagram", brings: ["posts"] },
  { id: "tiktok", name: "TikTok", brings: ["posts"] },
  { id: "youtube", name: "YouTube", brings: ["posts"] },
  { id: "substack", name: "Substack", brings: ["readers"] },
  { id: "goodreads", name: "Goodreads", brings: ["books"] },
  { id: "letterboxd", name: "Letterboxd", brings: ["films"] },
  { id: "netflix", name: "Netflix", brings: ["series"] },
  { id: "duolingo", name: "Duolingo", brings: ["streak"] },
  { id: "googlecalendar", name: "Google Calendar", brings: ["places"] },
  { id: "airbnb", name: "Airbnb", brings: ["places"] },
];

/** A tile as the skill writes it: reference/blueprints.md there. */
export type Tile = { kind: string; words: string } & Record<string, unknown>;
export type Idea = { id: string; label: string; tile: Tile };
export type Section = { id: string; name: string; ideas: Idea[] };

/** 1 January to 23 December with more of it from autumn on, the same every time. */
const commits = Object.fromEntries(
  Array.from({ length: 357 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 0, 1 + i));
    const chance = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const weekend = [0, 6].includes(day.getUTCDay());
    return [day.toISOString().slice(0, 10), Math.max(0, Math.round(Math.abs(chance) * (i > 230 ? 16 : 9) - (weekend ? 6 : 2)))];
  }),
);

/** The first two ideas of a section are the ones it starts with. */
export const SECTIONS: Section[] = [
  {
    id: "work",
    name: "Work",
    ideas: [
      { id: "shipped", label: "Things I shipped", tile: { kind: "things", number: 14, from: 5, icon: "star", words: "things shipped, up from five" } },
      {
        id: "ai",
        label: "Talking to AI",
        tile: { kind: "bars", words: "chats with AI", unit: "chats", months: [41, 48, 66, 71, 90, 84, 102, 97, 131, 158, 171, 143] },
      },
      { id: "commits", label: "Commits", tile: { kind: "calendar", words: "commits, most of them since autumn", unit: "commits", days: commits } },
      {
        id: "earned",
        label: "Clients and money",
        tile: {
          kind: "versus",
          number: 38400,
          prefix: "$",
          words: "from four clients",
          up: { unit: "hours", icon: "dot" },
          down: { prefix: "$", icon: "square" },
          items: [
            { name: "The big one", up: 380, down: 19500 },
            { name: "The steady one", up: 240, down: 11200 },
            { name: "The new one", up: 130, down: 5300 },
            { name: "A friend", up: 90, down: 2400 },
          ],
        },
      },
    ],
  },
  {
    id: "body",
    name: "Sport and health",
    ideas: [
      {
        id: "workouts",
        label: "Workouts",
        tile: {
          kind: "blocks",
          words: "workouts",
          unit: "workouts",
          kinds: [
            { name: "Runs", months: [3, 4, 7, 9, 10, 12, 11, 13, 15, 12, 5, 3] },
            { name: "Gym", months: [6, 5, 6, 4, 5, 3, 2, 3, 4, 5, 8, 6] },
            { name: "Yoga", months: [2, 2, 3, 1, 2, 4, 3, 2, 1, 2, 3, 2] },
          ],
        },
      },
      {
        id: "record",
        label: "A personal best",
        tile: {
          kind: "before_after",
          number: 21,
          suffix: " km",
          words: "in one go, from five",
          before: { label: "January", piles: [5] },
          after: { label: "October", piles: [21] },
        },
      },
      { id: "age", label: "Body age", tile: { kind: "years", age: 30.4, passport: 34, words: "years younger, says my watch" } },
      {
        id: "strength",
        label: "Strength",
        tile: {
          kind: "barbell",
          weight: 60,
          words: "the bar I was afraid of",
          lifts: [
            { name: "Deadlift", reps: 10 },
            { name: "Squat", reps: 7 },
            { name: "Bench", reps: 2 },
          ],
        },
      },
      {
        id: "steps",
        label: "Km on foot",
        tile: { kind: "bars", words: "km on foot", unit: "km", months: [96, 88, 121, 143, 160, 171, 214, 236, 158, 149, 102, 71] },
      },
    ],
  },
  {
    id: "music",
    name: "Music",
    ideas: [
      { id: "fan", label: "Biggest fan of", tile: { kind: "crowd", top: 0.5, words: "of Big Thief listeners" } },
      {
        id: "artists",
        label: "Top artists",
        tile: {
          kind: "list",
          text: "Big Thief",
          words: "the sound of my year",
          list: [
            { name: "Big Thief", value: 412, text: "412 plays" },
            { name: "Fred again..", value: 288, text: "288" },
            { name: "Nina Simone", value: 197, text: "197" },
          ],
        },
      },
      { id: "minutes", label: "Minutes of music", tile: { kind: "record", number: 31400, words: "minutes of music", label_top: "523 hours", label_bottom: "87 artists" } },
      {
        id: "hours",
        label: "When I listen",
        tile: { kind: "clock", text: "23:00", words: "when the headphones go on", unit: "plays", hours: [22, 9, 3, 1, 0, 1, 4, 12, 18, 11, 8, 7, 9, 8, 6, 7, 9, 14, 17, 15, 18, 24, 31, 38] },
      },
      { id: "concerts", label: "Concerts", tile: { kind: "things", number: 9, icon: "ticket", highlight: 2, words: "concerts, two of them alone" } },
    ],
  },
  {
    id: "stories",
    name: "Books, films, series",
    ideas: [
      {
        id: "books",
        label: "Books",
        tile: {
          kind: "shelf",
          wide: true,
          words: "books, one of them twice",
          books: [
            ["The Overstory", 502],
            ["Stoner", 288, true],
            ["Piranesi", 272],
            ["Middlemarch", 880],
            ["Circe", 393],
            ["Orbital", 136],
            ["James", 303],
            ["Gilead", 247],
            ["Kindred", 287],
            ["Babel", 545],
            ["Foster", 88],
            ["Pachinko", 490],
            ["Trust", 402],
            ["Intermezzo", 448],
          ].map(([title, pages, favourite]) => ({ title, pages, favourite })),
        },
      },
      { id: "films", label: "Films", tile: { kind: "things", number: 63, icon: "ticket", highlight: 9, words: "films, nine in a cinema" } },
      {
        id: "series",
        label: "Series",
        tile: {
          kind: "list",
          text: "Slow Horses",
          words: "the one I could not stop",
          list: [
            { name: "Slow Horses", value: 24, text: "24 episodes" },
            { name: "Severance", value: 19, text: "19" },
            { name: "The Bear", value: 10, text: "10" },
          ],
        },
      },
    ],
  },
  {
    id: "places",
    name: "Places",
    ideas: [
      {
        id: "places",
        label: "Places I went to",
        tile: {
          kind: "stamps",
          words: "places I had never been to",
          places: [
            { name: "Porto", date: "Feb" },
            { name: "Lagos", date: "Apr" },
            { name: "Skye", date: "Jul" },
            { name: "Ghent", date: "Aug" },
            { name: "Whitby", date: "Oct" },
            { name: "Tromsø", date: "Dec", favourite: true },
          ],
        },
      },
      { id: "nights", label: "Nights away", tile: { kind: "stacks", words: "nights away from home", unit: "nights", months: [0, 4, 2, 7, 0, 3, 10, 12, 2, 4, 0, 5] } },
    ],
  },
  {
    id: "people",
    name: "People",
    ideas: [
      { id: "together", label: "Every day with someone", tile: { kind: "days", words: "days with Pelle, our dog", unit: "days with Pelle", icon: "heart" } },
      { id: "calls", label: "Calls home", tile: { kind: "things", number: 61, icon: "heart", exact: false, words: "calls to Mum" } },
      { id: "dinners", label: "Dinners with friends", tile: { kind: "stacks", words: "dinners with friends", unit: "dinners", months: [2, 3, 1, 4, 5, 3, 6, 4, 3, 5, 4, 7] } },
    ],
  },
  {
    id: "online",
    name: "What I put online",
    ideas: [
      {
        id: "followers",
        label: "Followers",
        tile: { kind: "climb", words: "followers", unit: "new followers", totals: { "2026-01-01": 316, "2026-03-15": 402, "2026-05-20": 890, "2026-08-02": 1120, "2026-10-11": 2460, "2026-12-20": 3180 } },
      },
      {
        id: "posts",
        label: "Best posts",
        tile: {
          kind: "list",
          number: 36000,
          words: "views on my best post",
          list: [
            { name: "Why I quit", value: 36000 },
            { name: "What I charge", value: 12300 },
            { name: "A slow website", value: 5400 },
          ],
        },
      },
      { id: "readers", label: "Readers", tile: { kind: "things", number: 284, from: 61, icon: "person", words: "readers, up from 61" } },
    ],
  },
  {
    id: "me",
    name: "Things I learned or kept doing",
    ideas: [
      { id: "streak", label: "A streak", tile: { kind: "streak", number: 41, words: "days of Italian in a row" } },
      {
        id: "firsts",
        label: "Firsts",
        tile: {
          kind: "list",
          text: "Open water",
          words: "the first I was most afraid of",
          list: [
            { name: "Swam in the sea", value: 3, text: "August" },
            { name: "Spoke on a stage", value: 2, text: "May" },
            { name: "Cooked for twenty", value: 1, text: "November" },
          ],
        },
      },
      { id: "habit", label: "A small habit", tile: { kind: "clock", text: "6:00", words: "when I am at my best", unit: "mornings", hours: [0, 0, 0, 0, 1, 14, 41, 33, 12, 4, 3, 2, 5, 6, 3, 2, 4, 9, 17, 12, 6, 3, 1, 0] } },
    ],
  },
];

/** Shown until something is chosen, so nobody begins with an empty page. */
export const SAMPLE = ["commits", "fan", "artists", "age", "record", "places", "calls"];

/** The looks of the skill in the words of somebody who has not read it. */
export const LOOKS: Record<string, string> = {
  ember: "Warm, precise",
  gazette: "A newspaper",
  meadow: "Slow, green",
  pool: "Clean, blue",
  gig: "Loud",
  sorbet: "Soft, playful",
  library: "Bookish",
  console: "Dark, code",
};

export const AUDIENCES = ["Anyone, I’ll post it", "Friends and family", "Work", "Only me"];
