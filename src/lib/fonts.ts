import localFont from "next/font/local";

// The .latin files are cut down from the full ones beside them (every Latin letter, digits, punctuation):
// python3 -m fontTools.subset UncutSans-Regular.woff2 --flavor=woff2 --output-file=UncutSans-Regular.latin.woff2 \
//   --layout-features=kern,liga,clig,calt,ccmp,locl,mark,mkmk,tnum,rlig \
//   --unicodes=U+0020-007E,U+00A0-017F,U+0192,U+0218-021B,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+20BD,U+2122,U+2190-2199,U+2212
export const sans = localFont({
  src: [
    { path: "../assets/fonts/UncutSans-Regular.latin.woff2", weight: "400" },
    { path: "../assets/fonts/UncutSans-Medium.latin.woff2", weight: "500" },
  ],
});
