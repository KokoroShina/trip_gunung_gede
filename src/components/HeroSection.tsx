import { ArrowDown, Compass } from 'lucide-react';
import { HERO_MOUNTAIN_IMAGE } from '../data/equipmentCatalog';

interface HeroSectionProps {
  destinationName: string;
}

export function HeroSection({ destinationName }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#1D4232] text-white min-h-screen flex flex-col items-center justify-center"
    >
      {/* Dominant realistic mountain landscape photograph */}
      <img
        src={HERO_MOUNTAIN_IMAGE}
        alt="Panorama pegunungan Indonesia di atas lautan awan saat matahari terbit"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Measured contrast scrim for crisp WCAG AA readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#12261C]/90 via-[#183326]/75 to-[#12261C]/55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#12261C]/80 via-transparent to-[#12261C]/35"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold tracking-wider text-[#DDE7D9] sm:text-sm mb-6">
          Kalkulator Anggaran Pendakian <span aria-hidden="true">·</span> Plan less. Explore more.
        </p>

        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-white text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1] mb-6">
          Jelajahi Gunung Gede
        </h1>

        <p className="mt-5 max-w-xl mx-auto text-base leading-relaxed text-[#F5F3EC]/90 sm:text-lg mb-10">
          ada yang jatuh cinta lalu bersama, ada yang jatuh cinta lalu berkelana.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#trip-info"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#285A43] px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-all duration-150 hover:bg-[#1D4232] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9]"
          >
            <span>Hitung Anggaran Saya</span>
            <ArrowDown className="h-4 w-4" />
          </a>

          <a
            href="#equipment"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9]"
          >
            <Compass className="h-4 w-4" />
            <span>Jelajahi Peralatan</span>
          </a>
        </div>
      </div>
    </section>
  );
}
