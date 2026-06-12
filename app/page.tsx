import Reveal from "./Reveal";
import { LiveBoard, ClassFinder, Schedule } from "./widgets";

const WHATSAPP = "https://wa.me/52TUNUMERO?text=Hola%2C%20quiero%20reservar%20una%20clase%20de%20prueba";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#111010] text-[#F0EBE1] antialiased selection:bg-[#C4622D] selection:text-[#F0EBE1] overflow-x-hidden">

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-[#111010]/80 backdrop-blur-xl border-b border-[#F0EBE1]/5">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <span className="font-serif text-xl font-semibold tracking-tight">
            FORJA<span className="text-[#C4622D]">.</span>
          </span>
          <a
            href="#horario"
            className="px-5 py-2 bg-[#C4622D] text-[#F0EBE1] rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.04] hover:bg-[#D26F38] active:scale-[0.96]"
          >
            Clase gratis
          </a>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6">

        {/* HERO — split: mensaje + tablero en vivo */}
        <header className="min-h-screen flex items-center pt-16 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center w-full">
            <div>
              <Reveal>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C4622D] mb-6">
                  Estudio de entrenamiento — Puebla
                </p>
              </Reveal>
              <Reveal delay={100}>
                <h1 className="leading-[0.95] tracking-tight mb-7">
                  <span className="block font-sans font-black uppercase text-[clamp(2.8rem,6.5vw,5.5rem)]">
                    El cuerpo
                  </span>
                  <span className="block font-serif italic font-light text-[clamp(2.8rem,6.5vw,5.5rem)] text-[#C4622D]">
                    se forja
                  </span>
                  <span className="block font-sans font-black uppercase text-[clamp(2.8rem,6.5vw,5.5rem)]">
                    a diario.
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={200}>
                <p className="text-base text-[#F0EBE1]/50 leading-relaxed max-w-sm mb-8">
                  Grupos de máximo 12 personas. Coaches que conocen tu nombre,
                  tu técnica y hasta dónde puedes llegar.
                </p>
              </Reveal>
              <Reveal delay={300}>
                <a
                href="#horario"
            className="px-5 py-2 bg-[#C4622D] text-[#F0EBE1] rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.04] hover:bg-[#D26F38] active:scale-[0.96]"
          >
            Clase gratis
          </a>
              </Reveal>
            </div>

            <Reveal delay={250}>
              <LiveBoard />
            </Reveal>
          </div>
        </header>

        {/* QUIZ — la pieza central */}
        <section className="py-24">
          <Reveal>
            <div className="flex items-baseline gap-4 mb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C4622D]">
                01
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-light tracking-tight">
                ¿No sabes por dónde empezar?
              </h2>
            </div>
            <p className="text-sm text-[#F0EBE1]/40 mb-10 ml-9">
              Dos preguntas. Te decimos tu clase ideal.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ClassFinder />
          </Reveal>
        </section>

        {/* HORARIO INTERACTIVO */}
        <section className="py-24">
          <Reveal>
            <div className="flex items-baseline gap-4 mb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C4622D]">
                02
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-light tracking-tight">
                Elige tu día
              </h2>
            </div>
            <p className="text-sm text-[#F0EBE1]/40 mb-10 ml-9">
              Toca cualquier clase y resérvala directo por WhatsApp.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <Schedule />
          </Reveal>
        </section>

        {/* TESTIMONIO */}
        <section className="py-24">
          <Reveal>
            <figure className="max-w-3xl">
              <blockquote className="font-serif font-light italic text-[clamp(1.6rem,3.5vw,2.8rem)] leading-[1.3] tracking-tight mb-8">
                <span className="text-[#C4622D]">"</span>Empecé sin poder hacer
                una lagartija. Hoy compito en funcional. Aquí te empujan
                <span className="text-[#C4622D]"> sin presionarte.</span>
                <span className="text-[#C4622D]">"</span>
              </blockquote>
              <figcaption className="flex items-center gap-4">
                <span className="h-px w-12 bg-[#C4622D]" />
                <span className="text-sm text-[#F0EBE1]/50">
                  Daniela R. — miembro desde 2024
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </section>

        {/* CTA FINAL */}
        <section className="py-24 border-t border-[#F0EBE1]/10">
          <Reveal>
            <h2 className="leading-[0.95] tracking-tight mb-9">
              <span className="block font-sans font-black uppercase text-[clamp(2.5rem,8vw,6.5rem)]">
                ¿Entrenamos
              </span>
              <span className="block font-serif italic font-light text-[clamp(2.5rem,8vw,6.5rem)] text-[#C4622D]">
                mañana?
              </span>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start px-9 py-4 bg-[#C4622D] text-[#F0EBE1] rounded-full text-sm font-semibold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.04] hover:bg-[#D26F38] active:scale-[0.96]"
              >
                Reservar por WhatsApp
              </a>
              <p className="text-sm text-[#F0EBE1]/40">
                Primera clase gratis. Sin contratos, sin letras chiquitas.
              </p>
            </div>
          </Reveal>
        </section>

      </div>

      {/* FOOTER — logo cortado */}
      <footer className="border-t border-[#F0EBE1]/10">
        <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#F0EBE1]/30">
          <span>Av. Ejemplo 123, Puebla, Pue.</span>
          <div className="flex gap-6">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="hover:text-[#F0EBE1] transition-colors duration-300">
              WhatsApp
            </a>
            <a href="#" className="hover:text-[#F0EBE1] transition-colors duration-300">
              Instagram
            </a>
          </div>
        </div>
        <div className="overflow-hidden h-[16vw] relative" aria-hidden="true">
          <p className="font-serif font-semibold text-[clamp(5rem,22vw,20rem)] leading-none tracking-tight text-[#F0EBE1]/[0.06] absolute left-1/2 -translate-x-1/2 top-0 whitespace-nowrap select-none">
            FORJA<span className="text-[#C4622D]/15">.</span>
          </p>
        </div>
      </footer>

    </main>
  );
}