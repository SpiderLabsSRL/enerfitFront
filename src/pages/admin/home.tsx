// src/pages/admin/Home.tsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Scale,
  Menu,
  X,
  MapPin,
  Phone,
  Clock,
  Facebook,
  Instagram,
  ArrowRight,
  ChevronDown,
  Dumbbell,
  Flame,
  Trophy,
  MessageCircle,
} from "lucide-react";
import mutantLogo from "@/assets/mutant-logo.png";
import heroBg from "@/assets/img-bunker/hero-fondo.jpg";
import heroImg1 from "@/assets/img-bunker/hero-mancuernas.jpg";
import heroImg2 from "@/assets/img-bunker/hero-entrenamiento.jpg";

import { CalcularIMC } from "./CalcularIMC";
import { Planes } from "./Planes";
import { PorQueElegirnos } from "./PorQueElegirnos";
import { UneteAhora } from "./UneteAhora";
import { Tienda } from "./Tienda";

const NAV_ITEMS = [
  { id: "planes", label: "Planes" },
  { id: "tienda", label: "Tienda" },
  { id: "imc", label: "Calcular IMC", icon: Scale },
  { id: "porque-elegirnos", label: "¿Por qué elegirnos?" },
];

const MARQUEE_WORDS = [
  "Fuerza",
  "Cardio",
  "Funcional",
  "Disciplina",
  "Comunidad",
  "Resultados",
  "Energía",
  "Savage",
];

const HERO_STATS = [
  { icon: Clock, value: "6:30 – 22:00", label: "Lunes a viernes" },
  { icon: Dumbbell, value: "4 zonas", label: "Fuerza, cardio y más" },
  { icon: Trophy, value: "100%", label: "Actitud savage" },
];

const HORARIOS = [
  { dia: "Lunes - Viernes", hora: "6:30 AM - 10:00 PM", nota: "Acceso completo a todas las áreas" },
  { dia: "Sábados", hora: "7:30 AM - 1:00 PM", nota: "Horario especial de fin de semana" },
  { dia: "Domingos", hora: "CERRADO" },
];

const whatsappMessage = encodeURIComponent(
  "¡Hola gimnasio SAVAGE! Quisiera información por favor."
);
const WHATSAPP_URL = `https://wa.me/59171751585?text=${whatsappMessage}`;

export function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80;
      const top =
        element.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: "smooth" });
      setMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-landing overflow-x-hidden">
      {/* ================= NAVBAR ================= */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || menuOpen
            ? "bg-background/85 backdrop-blur-md border-b border-primary/20 shadow-lg shadow-black/30"
            : "bg-gradient-to-b from-black/70 to-transparent border-b border-transparent"
        }`}
      >
        <div className="container mx-auto px-4">
          <div
            className={`flex items-center justify-between transition-all duration-300 ${
              scrolled ? "py-2" : "py-4"
            }`}
          >
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Ir al inicio"
            >
              <img
                src={mutantLogo}
                alt="SAVAGE FITNESS CLUB"
                className={`object-contain transition-all duration-300 ${
                  scrolled ? "h-12" : "h-16"
                }`}
              />
            </button>

            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wider uppercase">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  className="nav-link flex items-center gap-2 text-foreground/85 hover:text-primary transition-colors"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {label}
                </button>
              ))}
              <button
                onClick={() => scrollToSection("unete-ahora")}
                className="bg-gold text-primary-foreground font-bold px-5 py-2.5 rounded-full shadow-[0_0_24px_hsl(39_48%_57%/0.45)] hover:shadow-[0_0_32px_hsl(39_48%_57%/0.7)] hover:-translate-y-0.5 transition-all"
              >
                Inscribirse
              </button>
            </nav>

            <button
              className="md:hidden p-2 rounded-lg hover:bg-white/5"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Abrir menú"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden pb-5 pt-2 border-t border-primary/20"
            >
              <div className="flex flex-col gap-1 text-center font-semibold uppercase tracking-wider text-sm">
                <button
                  onClick={() => scrollToSection("unete-ahora")}
                  className="py-3 rounded-lg hover:bg-white/5 hover:text-primary transition-colors"
                >
                  Consultar membresía
                </button>
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => scrollToSection(id)}
                    className="py-3 rounded-lg hover:bg-white/5 hover:text-primary transition-colors flex items-center justify-center gap-2"
                  >
                    {Icon && <Icon className="h-4 w-4" />}
                    {label}
                  </button>
                ))}
                <button
                  onClick={() => scrollToSection("unete-ahora")}
                  className="mt-2 bg-gold text-primary-foreground font-bold py-3 rounded-full"
                >
                  Inscribirse
                </button>
              </div>
            </motion.nav>
          )}
        </div>
      </header>

      <main>
        {/* ================= HERO ================= */}
        <section className="relative min-h-[100svh] flex items-center overflow-hidden landing-grain">
          {/* Foto de fondo */}
          <div
            className="absolute inset-0 bg-cover bg-center scale-105"
            style={{ backgroundImage: `url(${heroBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-black/60" />
          {/* Brillos de color */}
          <div className="absolute -top-32 -left-32 w-[32rem] h-[32rem] rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-secondary/30 blur-[120px]" />

          <div className="container mx-auto px-4 relative z-10 pt-32 pb-24">
            <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
              {/* Texto */}
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/40 bg-primary/10 backdrop-blur-sm mb-6"
                >
                  <Flame className="h-4 w-4 text-primary" />
                  <span className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-primary">
                    Cochabamba · Bolivia
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="font-display uppercase leading-[0.9] tracking-wide text-[3.4rem] sm:text-7xl lg:text-[5.5rem] xl:text-[6.5rem]"
                >
                  Suda. Sonríe.
                  <br />
                  <span className="text-gold">Transforma</span>
                  <br />
                  tu energía.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.25 }}
                  className="mt-6 text-base sm:text-lg text-foreground/75 max-w-xl leading-relaxed"
                >
                  Más que levantar peso: aquí construimos hábitos, salud y
                  confianza. Un espacio diseñado para retarte hoy y celebrar
                  cada avance.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="mt-8 flex flex-col sm:flex-row gap-3"
                >
                  <button
                    onClick={() => scrollToSection("planes")}
                    className="group bg-gold text-primary-foreground font-bold uppercase tracking-wider px-8 py-4 rounded-full flex items-center justify-center gap-2 shadow-[0_10px_40px_-10px_hsl(39_48%_57%/0.8)] hover:-translate-y-0.5 transition-all"
                  >
                    Ver planes
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </button>
                  <button
                    onClick={() => scrollToSection("unete-ahora")}
                    className="font-bold uppercase tracking-wider px-8 py-4 rounded-full border-2 border-foreground/30 hover:border-primary hover:text-primary backdrop-blur-sm bg-white/5 transition-all"
                  >
                    Consultar mi membresía
                  </button>
                </motion.div>

                {/* Stats */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  className="mt-12 grid grid-cols-3 gap-3 sm:gap-6 max-w-xl"
                >
                  {HERO_STATS.map(({ icon: Icon, value, label }) => (
                    <div
                      key={label}
                      className="border-l-2 border-primary/60 pl-3 sm:pl-4"
                    >
                      <Icon className="h-4 w-4 text-primary mb-1.5" />
                      <div className="font-display text-xl sm:text-3xl tracking-wide leading-none">
                        {value}
                      </div>
                      <div className="text-[11px] sm:text-xs text-foreground/60 mt-1">
                        {label}
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Collage de fotos */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="hidden lg:block relative h-[500px]"
              >
                <div className="absolute right-0 top-0 w-[62%] h-[82%] rounded-3xl overflow-hidden border border-primary/30 shadow-2xl shadow-black/60 rotate-2">
                  <img src={heroImg1} alt="Zona de mancuernas" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="absolute left-0 bottom-0 w-[55%] h-[70%] rounded-3xl overflow-hidden border border-primary/30 shadow-2xl shadow-black/60 -rotate-3">
                  <img src={heroImg2} alt="Área de entrenamiento" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="absolute left-[38%] top-[44%] bg-background/90 backdrop-blur-md border border-primary/40 rounded-2xl px-5 py-4 shadow-xl">
                  <div className="font-display text-4xl text-gold leading-none">#Savage</div>
                  <div className="text-xs text-foreground/70 mt-1">Fitness Club</div>
                </div>
              </motion.div>
            </div>
          </div>

          <button
            onClick={() => scrollToSection("unete-ahora")}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-foreground/50 hover:text-primary transition-colors animate-bounce"
            aria-label="Bajar"
          >
            <ChevronDown className="h-7 w-7" />
          </button>
        </section>

        {/* ================= FRANJA ================= */}
        <div className="bg-gold py-3 overflow-hidden -rotate-1 scale-[1.02] shadow-[0_0_40px_hsl(39_48%_57%/0.35)] relative z-10">
          <div className="marquee-track">
            {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, i) => (
              <span
                key={i}
                className="font-display text-2xl sm:text-3xl tracking-widest uppercase text-primary-foreground px-6 flex items-center gap-6"
              >
                {word}
                <span className="text-primary-foreground/50">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ================= SECCIONES ================= */}
        <div id="unete-ahora">
          <UneteAhora />
        </div>

        <div className="section-divider" />
        <div id="planes">
          <Planes />
        </div>

        <div className="section-divider" />
        <div id="tienda">
          <Tienda />
        </div>

        <div className="section-divider" />
        <div id="imc">
          <CalcularIMC />
        </div>

        <div className="section-divider" />
        <div id="porque-elegirnos">
          <PorQueElegirnos />
        </div>

        {/* ================= CTA FINAL ================= */}
        <section className="relative overflow-hidden py-20 sm:py-28 landing-grain">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${heroBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/95 via-black/85 to-secondary/60" />
          <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[40rem] h-[20rem] rounded-full bg-primary/25 blur-[120px]" />
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h2 className="font-display uppercase text-5xl sm:text-7xl tracking-wide leading-none">
              Tu mejor versión <span className="text-gold">empieza hoy</span>
            </h2>
            <p className="mt-5 text-foreground/70 max-w-xl mx-auto">
              Escríbenos y te ayudamos a elegir el plan ideal para tus objetivos.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gold text-primary-foreground font-bold uppercase tracking-wider px-8 py-4 rounded-full flex items-center justify-center gap-2 shadow-[0_10px_40px_-10px_hsl(39_48%_57%/0.8)] hover:-translate-y-0.5 transition-all"
              >
                <MessageCircle className="h-5 w-5" />
                Escríbenos por WhatsApp
              </a>
              <button
                onClick={() => scrollToSection("unete-ahora")}
                className="font-bold uppercase tracking-wider px-8 py-4 rounded-full border-2 border-foreground/30 hover:border-primary hover:text-primary bg-white/5 transition-all"
              >
                Inscribirme
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="relative bg-black/60 border-t border-primary/20 pt-16 pb-8">
        <div className="absolute top-0 left-0 right-0 section-divider" />
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div>
              <img src={mutantLogo} alt="SAVAGE FITNESS CLUB" className="h-20 mb-5" />
              <p className="text-foreground/60 text-sm leading-relaxed mb-6">
                Más que levantar peso aquí construimos hábitos, salud y
                confianza. Un espacio diseñado para retarte hoy, cuidarte mañana
                y celebrar cada pequeño avance. ¡Suda, sonríe y transforma tu
                energía!
              </p>
              <div className="flex gap-3">
                {[
                  { href: "https://www.facebook.com/EnerFitNutrition/", label: "Facebook", icon: <Facebook className="h-5 w-5" /> },
                  { href: "https://www.instagram.com/enerfit.nutrition/", label: "Instagram", icon: <Instagram className="h-5 w-5" /> },
                  {
                    href: "https://www.tiktok.com/@enerfitnutrition?is_from_webapp=1&sender_device=pc",
                    label: "TikTok",
                    icon: (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                      </svg>
                    ),
                  },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-10 h-10 rounded-full border border-primary/30 flex items-center justify-center text-foreground/70 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-2xl tracking-wider mb-6 flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Contáctanos
              </h4>
              <div className="space-y-5 text-foreground/65">
                <a
                  href="https://maps.app.goo.gl/kaU6J78tvmC9PapL8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 group"
                >
                  <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                      SAVAGE FITNESS CLUB
                    </p>
                    <p className="text-sm">
                      Av. Simón López 275, Salon de Eventos 'La Riviera frente a
                      la Corte Electoral, Cochabamba, Bolivia
                    </p>
                  </div>
                </a>
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-primary transition-colors">
                    71751585
                  </a>
                  <span className="text-foreground/30">·</span>
                  <a
                    href={`https://wa.me/59164840640?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:text-primary transition-colors"
                  >
                    64840640
                  </a>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-display text-2xl tracking-wider mb-6 flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Horarios
              </h4>
              <div className="space-y-3">
                {HORARIOS.map((h) => (
                  <div
                    key={h.dia}
                    className="rounded-xl p-4 bg-white/[0.03] border border-white/10 hover:border-primary/40 transition-colors"
                  >
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-foreground font-medium">{h.dia}</span>
                      <span className="font-bold text-primary text-sm">{h.hora}</span>
                    </div>
                    {h.nota && (
                      <p className="text-xs text-foreground/50 mt-1">{h.nota}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-foreground/50">
            <p className="text-center md:text-left">
              © {new Date().getFullYear()} SAVAGE FITNESS CLUB. Todos los derechos reservados.
            </p>
            <p className="font-light">Realizado por SPIDERLABS SYSTEMS S.R.L.</p>
          </div>
        </div>
      </footer>

      {/* WhatsApp flotante */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
        className="fixed bottom-5 left-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg shadow-black/40 hover:scale-110 transition-transform"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    </div>
  );
}
