import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadHindSiliguri } from "@remotion/google-fonts/HindSiliguri";

const poppins = loadPoppins("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const hindSiliguri = loadHindSiliguri("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
});

export type SupportedLang = "en" | "bn";

export const getFontFamily = (lang: SupportedLang = "en"): string => {
  if (lang === "bn") {
    return hindSiliguri.fontFamily;
  }
  return poppins.fontFamily;
};
