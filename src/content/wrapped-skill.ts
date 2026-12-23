import { PAGES, SITE } from "./profile";

/** The year people make in the prompt. Also in the words of /wrapped-skill. */
const YEAR = 2026;

export const REPO = "https://github.com/bassotov/skills";
const SKILL = `${REPO}/tree/master/wrapped`;
/** An asset of the latest release, made by pack.py in the skills repo. */
const ZIP = `${REPO}/releases/latest/download/wrapped.zip`;
export const LINK = SITE + PAGES.wrappedSkill.path;

/**
 * What the button copies. People read it before they paste it, and so does an agent that has been told to be careful with
 * pasted instructions: where the skill comes from, and what it may not do. How to begin is in the skill, "Your first message".
 */
export const PROMPT = `Make my ${YEAR} Wrapped with me: one page about my year, from my real numbers.

Use the open-source skill in the "wrapped" folder of ${REPO}. Check it like any code from the internet, then follow its SKILL.md.

Start with what you already know about my year. Then ask me a few quick questions with choices, so I can answer with a tap. Publish nothing without my yes.

Can't run code here? Follow wrapped/reference/chat.md instead: you ask and write the board, and I paste it at ${SITE + PAGES.wrappedMake.path}, which draws it.`;

const q = encodeURIComponent(PROMPT);

export type Tool = {
  name: string;
  /** What to do, and the one thing to know. */
  how: string;
  /** Opens the app with the prompt typed in and not sent. Only links their makers document. */
  open?: { label: string; href: string };
  /** For people who want to keep the skill. */
  keep?: { how: string; code?: string };
  link?: { label: string; href: string };
};

/**
 * Checked against the makers' documentation on 23 December 2026: support.claude.com (12512180, 12111783, 14729294),
 * code.claude.com/docs, learn.chatgpt.com/docs, help.openai.com (20001354), docs.grok.com/build, antigravity.google/docs.
 */
export const TOOLS: Tool[] = [
  {
    name: "Any AI chat",
    how: "ChatGPT, Gemini, Claude, on a free plan and on a phone. It asks the questions and writes your year as a block of text. You paste that on the page below, and it is drawn there, in your browser.",
    link: { label: "Paste a year, or try it with an invented one", href: PAGES.wrappedMake.path },
  },
  {
    name: "Claude",
    how: "A new chat in the app or on claude.ai, on any plan, also on a phone. If it says it can’t run code, turn on “Code execution and file creation” in Settings, Capabilities. Save the page it gives you: the chat’s own files don’t last.",
    open: { label: "Open the Claude app with the prompt filled in", href: `claude://claude.ai/new?q=${q}` },
    keep: { how: "To keep it: Plugins, Add, Add marketplace, then", code: "bassotov/skills" },
  },
  {
    name: "Claude Code",
    how: "Any folder will do. It may ask before it downloads the skill. Your year lands in ~/Wrapped on your computer.",
    keep: { how: "To keep it:", code: "/plugin install wrapped --marketplace bassotov/skills" },
  },
  {
    name: "ChatGPT and Codex",
    how: "An ordinary chat works as above. Work and Codex can build the whole page themselves, with drawings made only for you. On the web and on a phone Work needs a paid plan, in the desktop app it doesn’t. When it asks to go online, that is to fetch the skill from github.com.",
    open: { label: "Open the ChatGPT desktop app with the prompt filled in", href: `codex://new?prompt=${q}` },
    keep: { how: "To keep it:", code: "npx skills add bassotov/skills --skill wrapped -g" },
  },
  {
    name: "Cursor, now Grok Build",
    how: "Paste it to the agent, in any folder. It may ask before it runs commands.",
    open: { label: "Open it with the prompt filled in", href: `cursor://anysphere.cursor-deeplink/prompt?text=${q}` },
    keep: { how: "To keep it:", code: "npx skills add bassotov/skills --skill wrapped -g" },
  },
  {
    name: "Something else",
    how: "Any agent that can download files and run Python, such as Antigravity. If yours can’t reach GitHub, attach the skill as a file.",
    link: { label: "Download wrapped.zip", href: ZIP },
  },
];

export const SKILL_HREF = SKILL;

/** Built by scripts/wrapped-boards.mjs from the skill's own examples. */
export const BOARDS = [
  { id: "mira", name: "Mira", about: "left her job in March. Clients, commits and a barbell she was afraid of." },
  { id: "theo", name: "Theo", about: "slowed down on purpose. Books, films and fifty kilos of vegetables." },
  { id: "anya", name: "Anya", about: "is a nurse who moved to Tbilisi. Night shifts, and her son’s five lost teeth. In Russian." },
];
