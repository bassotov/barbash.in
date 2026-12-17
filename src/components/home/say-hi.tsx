import { ArrowUp, ArrowUpRight } from "lucide-react";
import { NewsletterSubscribe } from "@/components/newsletter-subscribe";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { CopyEmail } from "./copy-email";
import { LondonTime } from "./london-time";
import { Postmark } from "./postmark";
import css from "./say-hi.module.css";

const EMAIL = "pasha@barbash.in";

const socials = [
  { label: "X", href: "https://x.com/pasha_barbashin" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/bassotov/" },
  { label: "YouTube", href: "https://www.youtube.com/@pasha_barbashin" },
  { label: "Telegram", href: "https://t.me/bassotov_blog" },
];

/** The room under the page: on larger screens the page slides up and uncovers it. */
export function SayHi() {
  return (
    <footer className={css.room}>
      <Postmark />
      <div className={css.inner}>
        <div className={css.upper}>
          <div>
            <h2 className={css.title}>
              <span>Congrats, you found the footer.</span> <span>Maybe give me a follow?</span>
            </h2>
            <div className={css.follow}>
              {socials.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className={css.pill}>
                  {social.label}
                  <ArrowUpRight aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className={css.title}>Above Average newsletter</h2>
            <div className={css.form}>
              <NewsletterSubscribe />
            </div>
            <p className={css.about}>
              <svg viewBox="0 0 22 26" aria-hidden>
                <path d="M20.5 23.6C12.2 23.4 7.6 17.4 7.9 3.2M2.4 8.9C4.6 7 6.5 5 7.9 2.6c1.7 2.2 3.6 3.9 6 5.5" />
              </svg>
              Put your email here to get personal stories and AI tips in your inbox.
            </p>
          </div>
        </div>

        <div className={css.mail}>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <CopyEmail email={EMAIL} className={css.copy} />
        </div>

        <div className={css.base}>
          <div className={css.local}>
            <span>
              <i className={css.dot} />
              London <LondonTime />
            </span>
            <ThemeSwitcher />
          </div>
          <a href="#top">
            <span>Back to top</span>
            <ArrowUp aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
