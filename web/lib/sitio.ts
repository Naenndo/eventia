import { readFile } from "node:fs/promises";
import path from "node:path";

export interface TemaSitio {
  color_primario: string;
  color_fondo: string;
  color_texto: string;
  color_acento: string;
  fuente: string;
}

export interface Sitio {
  tema: TemaSitio;
  textos: { titulo: string; subtitulo: string; pie: string };
  secciones: Record<string, boolean>;
}

/** Valores de respaldo. Deben coincidir con el `sitio` de datos.json del agente. */
export const SITIO_POR_DEFECTO: Sitio = {
  tema: {
    color_primario: "#556B2F",
    color_fondo: "#FDFBF7",
    color_texto: "#2C2C2C",
    color_acento: "#B47B2B",
    fuente: "Plus Jakarta Sans",
  },
  textos: {
    titulo: "Eventia",
    subtitulo: "Curaduría de proveedores para celebraciones memorables.",
    pie: "© 2026 Eventia. Todos los derechos reservados.",
  },
  secciones: { hero: true, galeria: true, precios: true, contacto: true },
};

/**
 * Lee `public/sitio.json` en tiempo de build. El agente hace commit de ese
 * archivo y Vercel reconstruye, así que la landing refleja el cambio.
 */
export async function leerSitio(): Promise<Sitio> {
  try {
    const bruto = await readFile(
      path.join(process.cwd(), "public", "sitio.json"),
      "utf-8"
    );
    const json = JSON.parse(bruto.replace(/^\uFEFF/, "")) as Partial<Sitio>;
    return {
      tema: { ...SITIO_POR_DEFECTO.tema, ...json.tema },
      textos: { ...SITIO_POR_DEFECTO.textos, ...json.textos },
      secciones: { ...SITIO_POR_DEFECTO.secciones, ...json.secciones },
    };
  } catch {
    return SITIO_POR_DEFECTO;
  }
}
