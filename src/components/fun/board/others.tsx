import { getImageProps, type StaticImageData } from "next/image";
import Link from "next/link";
import css from "./others.module.css";

type Other = { name: string; href: string; preview: StaticImageData };

/** The two cards under a board. */
export function Others({ projects }: { projects: Other[] }) {
  return (
    <section className={css.others}>
      <h2>Other fun projects</h2>
      <ul>
        {projects.map(({ name, href, preview }) => {
          // Why not <Image>: PreviewImage in app/page.tsx.
          const { props } = getImageProps({ src: preview, alt: "", width: 314, height: 196 });
          return (
            <li key={href}>
              <Link href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>
                <img {...props} alt="" />
                <span>{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
