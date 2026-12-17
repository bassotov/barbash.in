"use client";

import Script from "next/script";
import { useState } from "react";

/**
 * beehiiv's form. embed.js gives the frame its size, shows the "subscribed" message and makes room for a captcha,
 * so the frame waits for it: the form announces itself once, and an unheard form would be resized to 350px.
 *
 * beehiiv's other script, attribution.js, is left out on purpose. It only adds a source to frames that have none,
 * and the address below names one, so every subscriber is credited to barbash.in either way.
 */
export function NewsletterSubscribe() {
  const [ready, setReady] = useState(false);

  return (
    <>
      {/* After the page itself has loaded. Blocked by the browser, the form still works, just without the extras. */}
      <Script
        src="https://subscribe-forms.beehiiv.com/embed.js"
        strategy="lazyOnload"
        onReady={() => setReady(true)}
        onError={() => setReady(true)}
      />
      {ready && (
        <iframe
          src="https://subscribe-forms.beehiiv.com/5e384724-aa9c-4c0a-8872-26572be82414?utm_source=barbash.in&utm_medium=embed"
          className="beehiiv-embed !w-full !max-w-[432px] h-[87px] border-0 bg-transparent"
          data-test-id="beehiiv-embed"
          scrolling="no"
          loading="lazy"
          title="Subscribe to Above Average"
        />
      )}
    </>
  );
}
