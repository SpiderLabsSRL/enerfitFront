// src/pages/admin/views/PorQueElegirnos.tsx
import { useRef, useState } from "react";
import { Check, MapPin } from "lucide-react";

// Fotos de las instalaciones, recortadas a 4:5 (la proporción de las tarjetas)
import fuerza from "../../assets/img-bunker/fuerza.jpg";
import cardio from "../../assets/img-bunker/cardio.jpg";
import funcional from "../../assets/img-bunker/funcional.jpg";
import mancuernas from "../../assets/img-bunker/mancuernas.jpg";
import proteinBar from "../../assets/img-bunker/protein-bar.jpg";
import savage from "../../assets/img-bunker/savage.jpg";

export function PorQueElegirnos() {
  const carruselRef = useRef<HTMLDivElement>(null);
  const [activa, setActiva] = useState(0);

  const gymInfo = {
    name: "SAVAGE FITNESS CLUB",
    address:
      "Av. Simón López 275, Salon de Eventos 'La Riviera frente a la Corte Electoral, Cochabamba, Bolivia",
    mapLink: "https://maps.app.goo.gl/c9acAmABW2piLXSk6",
    images: [fuerza, cardio, funcional, mancuernas, proteinBar, savage],
  };

  const porQueElegirnos = [
    {
      title: "Área de Fuerza y Musculación",
      description:
        "Equipos de última generación para entrenamiento de pecho, espalda, piernas y brazos.",
    },
    {
      title: "Área de Cardio",
      description:
        "Cintas de correr y equipos cardiovasculares para mejorar tu resistencia y quemar calorías.",
    },
    {
      title: "Zona de Pesas y Entrenamiento Funcional",
      description:
        "Espacio completo con mancuernas, máquinas y áreas para rutinas de alto rendimiento.",
    },
    {
      title: "Zona de Mancuernas",
      description:
        "Espacio equipado con mancuernas y bancos para el entrenamiento de fuerza y tonificación muscular.",
    },
    {
      title: "Protein Bar",
      description:
        "Shakes, bebidas y antojos para recargar energía antes o después de entrenar.",
    },
    {
      title: "Ambiente Savage",
      description:
        "Un espacio renovado y con identidad propia para que saques tu lado salvaje.",
    },
  ];

  // Carrusel solo en celular: el avance del scroll indica la tarjeta activa
  const handleScroll = () => {
    const el = carruselRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    setActiva(Math.round((el.scrollLeft / max) * (porQueElegirnos.length - 1)));
  };

  const irATarjeta = (index: number) => {
    const el = carruselRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left: (max * index) / (porQueElegirnos.length - 1),
      behavior: "smooth",
    });
  };

  return (
    <section className="py-16 sm:py-24 relative overflow-hidden landing-grain">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[30rem] h-[30rem] bg-primary/10 rounded-full blur-[110px]" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        {/* Encabezado */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 items-end mb-10 sm:mb-14">
          <div>
            <span className="block text-xs font-semibold tracking-[0.3em] uppercase text-primary mb-3">
              Nuestras instalaciones
            </span>
            <h2 className="font-display uppercase text-5xl sm:text-6xl md:text-7xl tracking-wide leading-[0.95]">
              ¿Por qué <span className="text-gold">elegirnos?</span>
            </h2>
          </div>
          <div>
            <p className="text-foreground/70 leading-relaxed mb-5">
              Más que levantar peso aquí construimos hábitos, salud y confianza.
              Un espacio diseñado para retarte hoy, cuidarte mañana y celebrar
              cada pequeño avance. ¡Suda, sonríe y transforma tu energía!
            </p>
            <a
              href={gymInfo.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full border border-primary/40 bg-primary/10 pl-2 pr-5 py-2 hover:bg-primary hover:text-primary-foreground transition-all"
            >
              <span className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center group-hover:bg-primary-foreground group-hover:text-primary transition-colors">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold">Ver ubicación en Maps</span>
                <span className="block text-xs opacity-70">Av. Simón López 275, Cochabamba</span>
              </span>
            </a>
          </div>
        </div>

        {/* Características: carrusel en celular, grid desde sm */}
        <div
          ref={carruselRef}
          onScroll={handleScroll}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-5 sm:overflow-visible sm:snap-none"
        >
          {porQueElegirnos.map((item, index) => (
            <div
              key={index}
              className="group relative w-[82%] shrink-0 snap-center sm:w-auto overflow-hidden rounded-2xl border border-white/10 hover:border-primary/60 transition-all duration-300 aspect-[4/5] hover:-translate-y-1 hover:shadow-[0_20px_50px_-15px_hsl(39_48%_57%/0.4)]"
            >
              <img
                src={gymInfo.images[index]}
                alt={item.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />
              <div className="absolute top-4 left-4 font-display text-5xl text-gold leading-none">
                0{index + 1}
              </div>
              <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-primary/90 flex items-center justify-center shadow-lg">
                <Check className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="font-display uppercase text-2xl tracking-wide leading-tight mb-2">
                  {item.title}
                </h3>
                <p className="text-foreground/70 text-sm leading-relaxed">
                  {item.description}
                </p>
                <div className="mt-3 h-0.5 w-10 bg-primary transition-all duration-300 group-hover:w-20" />
              </div>
            </div>
          ))}
        </div>

        {/* Indicadores del carrusel (solo celular) */}
        <div className="flex justify-center mt-3 sm:hidden">
          {porQueElegirnos.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => irATarjeta(index)}
              aria-label={`Ver ${item.title}`}
              aria-current={activa === index}
              className="px-1.5 py-3"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  activa === index ? "w-6 bg-primary" : "w-2 bg-white/25"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
