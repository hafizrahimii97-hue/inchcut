import { ArrowRight, ChevronDown } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import type { CatalogSettings } from '../types/inchCut';

interface HeroSectionProps {
  catalog: CatalogSettings;
  onOrderClick: () => void;
  onExploreClick: () => void;
}

const COFFEE_BEAN_POSITIONS = [
  { top: '14%', left: '8%', size: 28, delay: 0 },
  { top: '28%', right: '7%', size: 34, delay: 1.2 },
  { bottom: '18%', left: '12%', size: 24, delay: 2.1 },
  { bottom: '22%', right: '14%', size: 30, delay: 0.7 },
];

export function HeroSection({
  catalog,
  onOrderClick,
  onExploreClick,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [coffeeImgError, setCoffeeImgError] = useState(false);
  const [chocoImgError, setChocoImgError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const coffeeParallaxY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : -45]);
  const chocoParallaxY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : 45]);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[calc(100vh-4rem)] bg-[#2B1711] text-[#FFF9F0] overflow-hidden flex items-center"
    >
      {/* Animated Chocolate Liquid Background Layers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full opacity-45 blur-3xl animate-chocolate-sway"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, #966344 0%, #593626 48%, rgba(43,23,17,0) 75%)',
          }}
        />
        <div
          className="absolute -bottom-32 right-[-6%] w-[560px] h-[560px] rounded-full opacity-50 blur-3xl animate-chocolate-sway"
          style={{
            animationDelay: '3s',
            background:
              'radial-gradient(circle at 60% 50%, #C99460 0%, #593626 42%, rgba(43,23,17,0) 74%)',
          }}
        />

        {/* Flowing Liquid Cocoa Wave SVG */}
        <svg
          className="absolute bottom-0 left-0 w-full h-44 sm:h-64 opacity-25"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            fill="#593626"
            d="M0,192L60,181.3C120,171,240,149,360,165.3C480,181,600,235,720,240C840,245,960,203,1080,176C1200,149,1320,139,1380,133.3L1440,128L1440,320L0,320Z"
          />
          <path
            fill="#966344"
            fillOpacity="0.45"
            d="M0,256L80,240C160,224,320,192,480,197.3C640,203,800,245,960,245.3C1120,245,1280,203,1360,181.3L1440,160L1440,320L0,320Z"
          />
        </svg>

        {/* Subtle Floating Coffee Beans Silhouettes */}
        {COFFEE_BEAN_POSITIONS.map((bean, idx) => (
          <motion.svg
            key={idx}
            width={bean.size}
            height={bean.size}
            viewBox="0 0 40 40"
            className="absolute text-[#C99460]/20 hidden md:block"
            style={{
              top: bean.top,
              left: bean.left,
              right: bean.right,
              bottom: bean.bottom,
            }}
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    y: [0, -10, 0],
                    rotate: [0, 8, -4, 0],
                  }
            }
            transition={{
              duration: 7 + idx,
              repeat: Infinity,
              delay: bean.delay,
              ease: 'easeInOut',
            }}
          >
            <ellipse cx="20" cy="20" rx="14" ry="18" fill="currentColor" />
            <path
              d="M20 4 C16 14, 24 26, 20 36"
              stroke="#2B1711"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
            />
          </motion.svg>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#C99460]"
            >
              Minuman Pracampuran Coffee &amp; Choco · 25g x 10 Sachet
            </motion.p>

            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#FFF9F0]"
              style={{ textWrap: 'balance' }}
            >
              KENALI <span className="text-[#C99460]">INCH-CUT</span>
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-[#E9D6BC] max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Dua pilihan perisa, satu pilihan untuk melengkapi rutin penjagaan diri anda.
            </motion.p>

            {/* Price Anchor */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="pt-1 flex flex-col items-center lg:items-start gap-1.5 text-sm text-[#E9D6BC]"
            >
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#C99460] font-mono-num whitespace-nowrap">
                BERMULA RM{catalog.box1Price} SAHAJA
              </span>
              <span className="text-xs sm:text-sm text-[#E9D6BC]/90 whitespace-nowrap">
                Pakej 2 Kotak RM{catalog.box2Price} · 3 Kotak RM{catalog.box3Price}
              </span>
            </motion.div>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <button
                type="button"
                onClick={onOrderClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#C99460] text-[#2B1711] font-semibold text-sm sm:text-base hover:bg-[#d8a776] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-black/30 cursor-pointer whitespace-nowrap"
              >
                <span>BELI SEKARANG</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-[#FFF9F0]/35 text-[#FFF9F0] font-medium text-sm sm:text-base hover:bg-[#FFF9F0]/10 hover:border-[#C99460] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>KENALI PRODUK</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </motion.div>
          </div>

          {/* Right Product Showcase Column: Both Official Packaging Boxes */}
          <div className="lg:col-span-6 relative flex items-center justify-center pt-4 lg:pt-0">
            <div
              className="absolute inset-8 rounded-full blur-3xl opacity-35 pointer-events-none"
              style={{
                background: 'radial-gradient(circle, #C99460 0%, transparent 70%)',
              }}
              aria-hidden="true"
            />

            <div className="relative grid grid-cols-2 gap-4 sm:gap-7 max-w-lg w-full items-end">
              {/* Coffee Box */}
              <motion.div
                style={{ y: coffeeParallaxY }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: [0, -10, 0],
                      }
                }
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -6 }}
                className="flex flex-col items-center group"
              >
                <div className="relative w-full aspect-[609/1022] drop-shadow-[0_24px_35px_rgba(0,0,0,0.65)]">
                  {!coffeeImgError ? (
                    <img
                      src={catalog.coffeeImageUrl}
                      alt="Kotak rasmi INCH-CUT Coffee 25g x 10 sachet"
                      referrerPolicy="no-referrer"
                      onError={() => setCoffeeImgError(true)}
                      className="w-full h-full object-contain rounded-sm"
                    />
                  ) : (
                    <div className="w-full h-full rounded-lg bg-[#593626] border border-[#C99460]/40 flex flex-col items-center justify-center p-4 text-center">
                      <span className="font-display text-xl text-[#C99460] font-bold">INCH-CUT</span>
                      <span className="text-xs text-[#FFF9F0] mt-1">COFFEE · 250g</span>
                    </div>
                  )}
                </div>
                <span className="mt-3 text-xs sm:text-sm font-medium tracking-wider text-[#E9D6BC] group-hover:text-[#C99460] transition-colors">
                  INCH-CUT COFFEE
                </span>
              </motion.div>

              {/* Choco Box */}
              <motion.div
                style={{ y: chocoParallaxY }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: [-6, 4, -6],
                      }
                }
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -6 }}
                className="flex flex-col items-center group"
              >
                <div className="relative w-full aspect-[613/1021] drop-shadow-[0_24px_35px_rgba(0,0,0,0.65)]">
                  {!chocoImgError ? (
                    <img
                      src={catalog.chocoImageUrl}
                      alt="Kotak rasmi INCH-CUT Choco 25g x 10 sachet"
                      referrerPolicy="no-referrer"
                      onError={() => setChocoImgError(true)}
                      className="w-full h-full object-contain rounded-sm"
                    />
                  ) : (
                    <div className="w-full h-full rounded-lg bg-[#593626] border border-[#C99460]/40 flex flex-col items-center justify-center p-4 text-center">
                      <span className="font-display text-xl text-[#C99460] font-bold">INCH-CUT</span>
                      <span className="text-xs text-[#FFF9F0] mt-1">CHOCO · 250g</span>
                    </div>
                  )}
                </div>
                <span className="mt-3 text-xs sm:text-sm font-medium tracking-wider text-[#E9D6BC] group-hover:text-[#C99460] transition-colors">
                  INCH-CUT CHOCO
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
