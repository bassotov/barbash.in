import { type ChildNode, type Element, isTag, isText } from "domhandler";
import { parseDocument } from "htmlparser2";
import Link from "next/link";
import { createElement, Fragment, type ReactNode } from "react";
import { imageSize, resolveHref, type Size, sized } from "@/lib/newsletter";
import css from "./post-body.module.css";

/**
 * An issue as beehiiv's feed has it, rebuilt from a list of known tags: the words and their order are beehiiv's, the look is
 * this site's. Styles, scripts and unknown tags never reach the page; the text inside an unknown tag does.
 */

/** Same meaning, same tag. beehiiv uses the small headings for size, so h3 to h6 are all one level here. */
const KEEP: Record<string, string> = {
  h1: "h2",
  h2: "h2",
  h3: "h3",
  h4: "h3",
  h5: "h3",
  h6: "h3",
  ul: "ul",
  li: "li",
  blockquote: "blockquote",
  b: "strong",
  strong: "strong",
  i: "em",
  em: "em",
  u: "u",
  s: "s",
  sup: "sup",
  sub: "sub",
  code: "code",
  pre: "pre",
  mark: "mark",
  thead: "thead",
  tbody: "tbody",
  tr: "tr",
  th: "th",
  td: "td",
};
const DROP = new Set(["style", "script", "noscript", "template", "form", "input", "button", "svg", "head", "title"]);
/** React allows no text between these, not even a space. */
const NO_TEXT = new Set(["thead", "tbody", "tr", "ul", "ol"]);
const WIDTHS = [640, 960, 1280, 1920];

const hasClass = (node: Element, name: string) => (node.attribs.class ?? "").split(/\s+/).includes(name);

function find(nodes: ChildNode[], test: (node: Element) => boolean): Element | undefined {
  for (const node of nodes) {
    if (!isTag(node)) continue;
    if (test(node)) return node;
    const inside = find(node.children, test);
    if (inside) return inside;
  }
}

function findAll(nodes: ChildNode[], test: (node: Element) => boolean): Element[] {
  return nodes.flatMap((node) => (isTag(node) ? [...(test(node) ? [node] : []), ...findAll(node.children, test)] : []));
}

const textOf = (nodes: ChildNode[]): string =>
  nodes.map((node) => (isText(node) ? node.data : isTag(node) ? textOf(node.children) : "")).join("");

const isImage = (node: Element) => node.name === "img" && !!node.attribs.src;

/** {{ first_name | friend }} is filled in per subscriber. A web page has none, so the fallback stands. */
const withoutMergeTags = (text: string) =>
  text.replace(/\{\{[^{}|]*(?:\|([^{}]*))?\}\}/g, (_, fallback: string | undefined) => fallback?.trim() ?? "");

export async function PostBody({ html, slugs }: { html: string; slugs: Set<string> }) {
  const document = parseDocument(html);
  // The feed wraps the issue in a body and a "Powered by beehiiv" footer. Only the body is the issue.
  const body = find(document.children, (node) => hasClass(node, "beehiiv__body"))?.children ?? document.children;

  const sources = [...new Set(findAll(body, isImage).map((node) => node.attribs.src))];
  const sizes = new Map(
    await Promise.all(sources.map(async (src) => [src, await imageSize(src)] as [string, Size | undefined])),
  );

  const all = (nodes: ChildNode[]): ReactNode => nodes.map((node, i) => <Fragment key={i}>{one(node)}</Fragment>);

  function link(href: string | undefined, children: ReactNode): ReactNode {
    const to = href && resolveHref(href, slugs);
    if (!to) return children;
    if (to.startsWith("/")) return <Link href={to}>{children}</Link>;
    return (
      <a href={to} target={to.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
        {children}
      </a>
    );
  }

  function picture(img: Element, href?: string, caption?: ChildNode[]): ReactNode {
    const { src, alt = "" } = img.attribs;
    const size = sizes.get(src);
    const image = (
      // Resized by beehiiv's own CDN, so it skips the one in next/image.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={sized(src, 1280) ?? src}
        srcSet={sized(src, 1280) && WIDTHS.map((width) => `${sized(src, width)} ${width}w`).join(", ")}
        sizes="(max-width: 688px) calc(100vw - 40px), 640px"
        alt={alt}
        width={size?.width}
        height={size?.height}
        loading="lazy"
        decoding="async"
      />
    );
    return (
      <figure className={size && size.height > size.width * 1.2 ? css.tall : undefined}>
        {link(href, image)}
        {caption && textOf(caption).trim() && <figcaption>{all(caption)}</figcaption>}
      </figure>
    );
  }

  function one(node: ChildNode): ReactNode {
    if (isText(node)) return withoutMergeTags(node.data);
    if (!isTag(node) || DROP.has(node.name)) return null;
    const { name, attribs, children } = node;

    // <div class="image"><a class="image__link"><img></a><div class="image__source">caption</div></div>
    if (hasClass(node, "image")) {
      const img = find(children, isImage);
      if (!img) return null;
      const source = find(children, (child) => hasClass(child, "image__source_text"));
      // The caption sits in a paragraph of its own, and a figcaption already is one.
      const parts = source?.children.filter((child) => !isText(child) || child.data.trim());
      const caption = parts?.length === 1 && isTag(parts[0]) && parts[0].name === "p" ? parts[0].children : source?.children;
      return picture(img, find(children, (child) => hasClass(child, "image__link"))?.attribs.href, caption);
    }

    // A file to download: <div class="recommendation"> with a title, a size line and a Download link.
    if (hasClass(node, "recommendation")) {
      const href = find(children, (child) => hasClass(child, "recommendation__link"))?.attribs.href;
      const title = textOf(find(children, (child) => hasClass(child, "recommendation__title"))?.children ?? []).trim();
      const about = findAll(children, (child) => hasClass(child, "recommendation__description"))
        .map((child) => textOf(child.children).trim())
        .filter(Boolean)
        .join(" ");
      if (!href || !title) return null;
      return (
        <p className={css.file}>
          {link(href, title)}
          {about && <span>{about}</span>}
        </p>
      );
    }

    // A button in the editor: <div class="button"><a class="button__link"><span>Label</span></a></div>
    if (hasClass(node, "button")) {
      const button = find(children, (child) => child.name === "a" && !!child.attribs.href);
      const label = textOf(button?.children ?? []).trim();
      if (!button || !label) return null;
      return <p className={css.button}>{link(button.attribs.href, label)}</p>;
    }

    switch (name) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        // beehiiv's ids, so a link to a section of an issue still lands on it.
        return createElement(KEEP[name], { id: attribs.id || undefined }, all(children));
      case "p":
        // beehiiv leaves empty paragraphs behind as spacing.
        if (!textOf(children).trim()) return find(children, isImage) ? all(children) : null;
        return <p>{all(children)}</p>;
      case "a":
        return link(attribs.href, all(children));
      case "img":
        return isImage(node) ? picture(node) : null;
      case "br":
        return <br />;
      case "hr":
        return <hr />;
      case "ol":
        return <ol start={Number(attribs.start) || undefined}>{all(children.filter((child) => !isText(child)))}</ol>;
      case "span":
        // A highlight in the editor. Every other colour belongs to the email and stays behind.
        return /background-color:/.test(attribs.style ?? "") ? <mark>{all(children)}</mark> : all(children);
      case "table": {
        // beehiiv puts the rows straight into the table. A browser adds the tbody itself, and React would then find a page
        // that is not the one it rendered.
        const parts = children.filter(isTag);
        const rows = parts.filter((part) => part.name === "tr");
        return (
          <table>
            {all(parts.filter((part) => part.name !== "tr"))}
            {rows.length > 0 && <tbody>{all(rows)}</tbody>}
          </table>
        );
      }
      case "iframe": {
        const video = attribs.src?.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/)?.[1];
        if (!video) return null;
        return (
          <iframe
            className={css.video}
            src={`https://www.youtube-nocookie.com/embed/${video}`}
            title="YouTube video"
            loading="lazy"
            allowFullScreen
          />
        );
      }
      case "div":
        // A coloured box in the editor: a note set apart from the text.
        if (hasClass(node, "section") && textOf(children).trim()) return <div className={css.note}>{all(children)}</div>;
        return all(children);
    }

    if (!KEEP[name]) return all(children);
    return createElement(KEEP[name], null, all(NO_TEXT.has(name) ? children.filter((child) => !isText(child)) : children));
  }

  return <div className={css.body}>{all(body)}</div>;
}
