import {
  Cormorant_Garamond,
  Inter,
  Lato,
  Merriweather,
  Plus_Jakarta_Sans,
  Poppins,
  Roboto,
} from "next/font/google";

const inter = Inter({ subsets: ["latin"], weight: ["400", "600", "700", "800"], display: "swap" });
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const merriweather = Merriweather({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Familias que el agente puede asignar al sitio. */
export const FAMILIAS: Record<string, string> = {
  Inter: inter.style.fontFamily,
  Roboto: roboto.style.fontFamily,
  Poppins: poppins.style.fontFamily,
  Lato: lato.style.fontFamily,
  Merriweather: merriweather.style.fontFamily,
  "Plus Jakarta Sans": jakarta.style.fontFamily,
  "Cormorant Garamond": cormorant.style.fontFamily,
};

export const FAMILIA_POR_DEFECTO = FAMILIAS["Plus Jakarta Sans"];
