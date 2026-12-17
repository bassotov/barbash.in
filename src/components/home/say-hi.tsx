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
            <h3 className={css.letter}>Subscribe to “Above{"\u00a0"}Average” newsletter</h3>
            <p className={css.about}>Personal stories, AI productivity</p>
            <div className={css.form}>
              <NewsletterSubscribe />
            </div>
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
