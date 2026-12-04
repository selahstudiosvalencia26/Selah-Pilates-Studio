import { Homemade_Apple, Karla, Marcellus } from "next/font/google";

// Three faces, each with one job:
// - script (Homemade Apple): the logo and the opening slogan only. Handwriting is hard to read in anything longer or smaller.
// - serif (Marcellus): headings. Carved-letter shapes, calm and upright. It has one weight and no italic, so never ask for either.
// - sans (Karla): everything people read or press.
export const sans = Karla({
  subsets: ["latin", "latin-ext"], // latin-ext carries the peso sign
  display: "swap",
  variable: "--font-karla",
});

export const serif = Marcellus({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  variable: "--font-marcellus",
});

export const script = Homemade_Apple({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  variable: "--font-apple",
});
