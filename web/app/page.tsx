import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FAMILIA_POR_DEFECTO, FAMILIAS } from "@/lib/fuentes";
import { leerSitio } from "@/lib/sitio";

export const metadata: Metadata = {
  title: "Eventia — Marketplace de lujo orgánico",
  description:
    "Curaduría de proveedores para eventos: música, catering, fotografía y espacios para celebraciones memorables.",
};

const categorias = [
  {
    titulo: "Saxofonistas",
    texto: "Música en vivo para recepciones, cócteles y ceremonias.",
    icono: "♫",
  },
  {
    titulo: "DJ & música",
    texto: "Sets curados para cada ambiente, del lounge a la pista.",
    icono: "♬",
  },
  {
    titulo: "Catering",
    texto: "Menús de autor, barras y servicio de mesa impecable.",
    icono: "❦",
  },
  {
    titulo: "Fotografía",
    texto: "Cobertura editorial y retrato para recordar cada detalle.",
    icono: "◉",
  },
  {
    titulo: "Espacios",
    texto: "Jardines, terrazas y salones con carácter propio.",
    icono: "⌂",
  },
  {
    titulo: "Wedding planner",
    texto: "Producción integral para que solo disfrutes la fiesta.",
    icono: "✧",
  },
];

const planes = [
  {
    nombre: "Básico",
    precio: "Gratis",
    periodo: "",
    destacado: false,
    beneficios: [
      "Perfil de proveedor publicado",
      "Hasta 3 fotos en la galería",
      "Solicitudes de clientes",
    ],
  },
  {
    nombre: "Esencial",
    precio: "$299",
    periodo: "/mes",
    destacado: true,
    beneficios: [
      "Agenda y calendario de eventos",
      "Hasta 20 fotos en la galería",
      "Recibos en PDF",
      "Eventos externos",
    ],
  },
  {
    nombre: "Pro",
    precio: "$549",
    periodo: "/mes",
    destacado: false,
    beneficios: [
      "Todo lo del plan Esencial",
      "Finanzas y reportes",
      "Cotizador con IA",
      "Gestor de setlist",
      "Prioridad en búsquedas",
    ],
  },
];

export default async function Home() {
  const { tema, textos, secciones } = await leerSitio();
  const familia = FAMILIAS[tema.fuente] ?? FAMILIA_POR_DEFECTO;

  const estilo: CSSProperties = {
    ["--color-primario" as string]: tema.color_primario,
    ["--color-fondo" as string]: tema.color_fondo,
    ["--color-texto" as string]: tema.color_texto,
    ["--color-acento" as string]: tema.color_acento,
    fontFamily: familia,
  };

  const borde = {
    borderColor: "color-mix(in srgb, var(--color-texto) 12%, transparent)",
  };

  return (
    <div
      style={estilo}
      className="min-h-screen bg-[var(--color-fondo)] text-[var(--color-texto)]"
    >
      {/* Navegación */}
      <header
        className="sticky top-0 z-30 border-b bg-[var(--color-fondo)]/90 backdrop-blur"
        style={borde}
      >
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span
              className="flex size-10 items-center justify-center rounded-full text-lg"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--color-primario) 14%, transparent)",
                color: "var(--color-primario)",
              }}
            >
              ✦
            </span>
            <span className="text-xl font-semibold tracking-tight">
              {textos.titulo}
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium md:flex">
            <Link href="/marketplace" className="hover:opacity-70">
              Proveedores
            </Link>
            <a href="#precios" className="hover:opacity-70">
              Planes
            </a>
            <Link href="/agenda" className="hover:opacity-70">
              Agenda
            </Link>
            <a href="#contacto" className="hover:opacity-70">
              Contacto
            </a>
          </div>

          <Link
            href="/login"
            className="rounded-full px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--color-primario)" }}
          >
            Entrar
          </Link>
        </nav>
      </header>

      {/* Hero */}
      {secciones.hero && (
        <section id="hero" className="relative overflow-hidden px-6 py-20">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(55% 50% at 15% 10%, color-mix(in srgb, var(--color-primario) 12%, transparent), transparent 70%), radial-gradient(45% 40% at 90% 30%, color-mix(in srgb, var(--color-acento) 16%, transparent), transparent 70%)",
            }}
          />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--color-primario) 10%, transparent)",
                  color: "var(--color-primario)",
                }}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: "var(--color-acento)" }}
                />
                Marketplace de lujo orgánico
              </span>
              <h1
                id="titulo"
                className="mt-5 text-5xl font-light leading-[1.05] tracking-tight sm:text-6xl"
              >
                {textos.titulo}
              </h1>
              <p id="subtitulo" className="mt-5 max-w-xl text-lg opacity-70">
                {textos.subtitulo}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/marketplace"
                  className="rounded-full px-7 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--color-primario)" }}
                >
                  Explorar proveedores
                </Link>
                <Link
                  href="/proveedor/crear-perfil"
                  className="rounded-full border px-7 py-3 text-sm font-semibold transition-colors hover:opacity-80"
                  style={{
                    borderColor: "var(--color-primario)",
                    color: "var(--color-primario)",
                  }}
                >
                  Ofrecer mis servicios
                </Link>
              </div>
            </div>

            <div
              className="grid w-full max-w-sm grid-cols-2 gap-3 rounded-3xl border p-4"
              style={borde}
            >
              {[
                ["+180", "proveedores"],
                ["+900", "eventos"],
                ["4.9★", "valoración"],
                ["42", "ciudades"],
              ].map(([dato, etiqueta]) => (
                <div
                  key={etiqueta}
                  className="rounded-2xl p-4"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--color-primario) 6%, transparent)",
                  }}
                >
                  <p
                    className="text-2xl font-semibold"
                    style={{ color: "var(--color-primario)" }}
                  >
                    {dato}
                  </p>
                  <p className="text-xs uppercase tracking-wider opacity-60">
                    {etiqueta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Galería / proveedores */}
      {secciones.galeria && (
        <section id="galeria" className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-10 max-w-2xl">
            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--color-primario)" }}
            >
              Proveedores
            </p>
            <h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">
              Talento extraordinario, curado
            </h2>
            <p className="mt-3 opacity-70">
              Cada proveedor pasa por una revisión de calidad antes de publicar su
              perfil.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categorias.map((c) => (
              <Link
                key={c.titulo}
                href="/marketplace"
                className="group rounded-2xl border p-6 transition-transform hover:-translate-y-1"
                style={borde}
              >
                <span
                  className="mb-4 flex size-11 items-center justify-center rounded-full text-lg"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--color-primario) 12%, transparent)",
                    color: "var(--color-primario)",
                  }}
                >
                  {c.icono}
                </span>
                <h3 className="text-lg font-semibold">{c.titulo}</h3>
                <p className="mt-2 text-sm opacity-70">{c.texto}</p>
                <span
                  className="mt-4 inline-block text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-acento)" }}
                >
                  Ver proveedores →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Precios */}
      {secciones.precios && (
        <section
          id="precios"
          className="px-6 py-16"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-primario) 5%, transparent)",
          }}
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 max-w-2xl">
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--color-primario)" }}
              >
                Planes
              </p>
              <h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">
                Crece con Eventia
              </h2>
              <p className="mt-3 opacity-70">
                Publica gratis y sube de plan cuando tu agenda lo pida.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {planes.map((p) => (
                <article
                  key={p.nombre}
                  className="relative rounded-2xl border bg-[var(--color-fondo)] p-6"
                  style={
                    p.destacado
                      ? { borderColor: "var(--color-primario)", borderWidth: 2 }
                      : borde
                  }
                >
                  {p.destacado && (
                    <span
                      className="absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-semibold text-white"
                      style={{ backgroundColor: "var(--color-acento)" }}
                    >
                      Más elegido
                    </span>
                  )}
                  <h3 className="text-lg font-semibold">{p.nombre}</h3>
                  <p className="mt-3">
                    <span className="text-3xl font-semibold">{p.precio}</span>
                    <span className="text-sm opacity-60">{p.periodo}</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {p.beneficios.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span style={{ color: "var(--color-primario)" }}>✓</span>
                        <span className="opacity-80">{b}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/proveedor/planes"
                    className="mt-6 block rounded-full px-4 py-3 text-center text-sm font-semibold"
                    style={
                      p.destacado
                        ? { backgroundColor: "var(--color-primario)", color: "#fff" }
                        : { border: "1px solid var(--color-primario)", color: "var(--color-primario)" }
                    }
                  >
                    Elegir {p.nombre}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contacto */}
      {secciones.contacto && (
        <section id="contacto" className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--color-primario)" }}
              >
                Contacto
              </p>
              <h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">
                Hablemos de tu evento
              </h2>
              <p className="mt-3 opacity-70">
                Cuéntanos qué celebras y te conectamos con los proveedores
                indicados.
              </p>

              <div className="mt-6 space-y-4 text-sm">
                {[
                  ["Correo", "hola@eventia.mx"],
                  ["Teléfono", "+52 644 555 0199"],
                  ["Estudio", "Av. Álvaro Obregón 210, Centro"],
                ].map(([etiqueta, valor]) => (
                  <div key={etiqueta} className="flex items-center gap-3">
                    <span
                      className="flex size-10 items-center justify-center rounded-full"
                      style={{
                        backgroundColor:
                          "color-mix(in srgb, var(--color-primario) 12%, transparent)",
                        color: "var(--color-primario)",
                      }}
                    >
                      ✦
                    </span>
                    <span>
                      <span className="block text-xs uppercase tracking-wider opacity-50">
                        {etiqueta}
                      </span>
                      <span className="opacity-80">{valor}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border p-8" style={borde}>
              <h3 className="text-xl font-semibold">Atención</h3>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ["Lunes a viernes", "9:00 – 19:00"],
                  ["Sábado", "10:00 – 15:00"],
                  ["Domingo", "Cerrado"],
                ].map(([d, h]) => (
                  <div
                    key={d}
                    className="flex items-center justify-between border-b pb-2"
                    style={borde}
                  >
                    <dt className="opacity-70">{d}</dt>
                    <dd className="font-semibold">{h}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="mailto:hola@eventia.mx"
                className="mt-6 block rounded-full px-4 py-3 text-center text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--color-primario)" }}
              >
                Escríbenos
              </a>
            </div>
          </div>
        </section>
      )}

      <footer
        id="pie"
        className="border-t px-6 py-8 text-center text-sm opacity-60"
        style={borde}
      >
        {textos.pie}
      </footer>
    </div>
  );
}
