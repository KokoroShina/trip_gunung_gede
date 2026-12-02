
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#trip-info', label: 'Info Trip' },
  { href: '#route-estimator', label: 'Rute & Waktu' },
  { href: '#equipment', label: 'Peralatan' },
  { href: '#expenses', label: 'Pengeluaran' },
  { href: '#budget-summary', label: 'Anggaran' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  const textColor = scrolled
    ? 'text-[#1D4232]'
    : 'text-white';

  return (
    <header
      className={`
        fixed inset-x-0 top-0 z-50 w-full
        transition-all duration-300 ease-in-out
        ${
          scrolled
            ? 'bg-[#F5F3EC]/95 backdrop-blur-md border-b border-[#292E2A]/10 shadow-sm'
            : 'bg-transparent border-b border-transparent'
        }
      `}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">

        {/* Brand */}
        <a
          href="#top"
          className={`font-display text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 transition-colors duration-300 ${textColor}`}
        >
          INFO NGESER
        </a>

        {/* Desktop Navigation */}
        <nav
          aria-label="Navigasi utama"
          className={`hidden md:flex items-center gap-7 text-sm font-medium transition-colors duration-300 ${textColor}`}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap py-1 transition-opacity duration-150 hover:opacity-70"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* CTA and Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#trip-info"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#285A43] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4232]"
          >
            Mulai Hitung
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className={`
              inline-flex md:hidden items-center justify-center
              rounded-lg p-2.5 transition-colors
              ${scrolled
                ? 'bg-white text-[#292E2A] border border-[#292E2A]/15'
                : 'bg-white/15 text-white border border-white/30'
              }
            `}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-[#292E2A]/10 bg-[#F5F3EC] px-4 py-4 md:hidden">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#292E2A] transition-colors hover:bg-[#E5E1D6]/70"
              >
                {link.label}
              </a>
            ))}

            <a
              href="#trip-info"
              onClick={handleNavClick}
              className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#285A43] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Mulai Hitung
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
