import localFont from "next/font/local";

export const sans = localFont({
  src: [
    { path: "../assets/fonts/UncutSans-Regular.woff2", weight: "400" },
    { path: "../assets/fonts/UncutSans-Medium.woff2", weight: "500" },
  ],
});
