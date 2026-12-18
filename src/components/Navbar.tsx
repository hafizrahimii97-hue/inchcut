import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'produk', label: 'Produk' },
  { id: 'kandungan', label: 'Kandungan' },
  { id: 'testimoni', label: 'Testimoni' },
  { id: 'pakej', label: 'Pakej' },
  { id: 'soalan-lazim', label: 'Soalan Lazim' },
];

export function Navbar({ onNavigateSection }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#2B1711]/95 backdrop-blur-md border-b border-[#C99460]/20 text-[#FFF9F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single line, no descriptors) */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-wider text-[#FFF9F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C99460] rounded"
        >
          INCH-CUT
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="text-sm font-medium text-[#E9D6BC] hover:text-[#C99460] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-[#C99460] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('tempah')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#C99460] text-[#2B1711] text-sm font-semibold hover:bg-[#d8a776] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFF9F0]"
          >
            Tempah Sekarang
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#C99460]/30 text-[#FFF9F0] hover:bg-[#593626] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi mudah alih"
          className="lg:hidden border-t border-[#C99460]/20 bg-[#2B1711] px-4 py-4 space-y-2"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#E9D6BC] hover:bg-[#593626] hover:text-[#FFF9F0] transition-colors"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('tempah')}
            className="w-full mt-2 py-3 px-4 rounded-lg bg-[#C99460] text-[#2B1711] text-sm font-semibold hover:bg-[#d8a776] transition-colors cursor-pointer"
          >
            Tempah Sekarang
          </button>
        </nav>
      )}
    </header>
  );
}
