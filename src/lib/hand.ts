import localFont from "next/font/local";

/** The handwriting of the signature in the header. */
// Licorice (Google Fonts, SIL Open Font License), cut down to the letters of "Pasha Barbashin": 2 KB instead of 22.
// Any other text needs a new cut: python3 -m fontTools.subset Licorice.woff2 --text="…" --flavor=woff2
// Stands in for a real signature. Swap the text for an inline SVG once there is one.
export const hand = localFont({ src: "../assets/fonts/Licorice-signature.woff2", weight: "400" });
