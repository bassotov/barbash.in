import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { ABOUT, NAME, SITE } from "@/content/profile";
import { sans } from "@/lib/fonts";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

/** Titles, descriptions and share images are set per page: lib/seo.ts. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: NAME, template: `%s | ${NAME}` },
  description: ABOUT,
  authors: [{ name: NAME, url: SITE }],
  creator: NAME,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The attribute lets Next jump to the top of a new page: the smooth scrolling (site-shell.tsx) would catch it halfway.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${sans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Analytics/>
      </body>
    </html>
  );
}
