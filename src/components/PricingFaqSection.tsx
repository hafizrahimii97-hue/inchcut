import { ArrowDown, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { CatalogSettings } from '../types/inchCut';
import { FLAVOUR_PRESETS, type FlavourPreset } from '../utils/orderLogic';

interface PricingFaqSectionProps {
  catalog: CatalogSettings;
  selectedCoffeeQty: number;
  selectedChocoQty: number;
  onSelectPreset: (coffeeQty: number, chocoQty: number) => void;
  onGoToOrderForm: () => void;
}

const FAQ_ITEMS = [
  {
    q: '1. Apakah INCH-CUT?',
    a: 'INCH-CUT ialah produk minuman pracampuran harian dalam kategori minuman detox yang hadir dalam dua pilihan perisa, iaitu INCH-CUT Coffee dan INCH-CUT Choco.',
  },
  {
    q: '2. Apakah perbezaan Coffee dan Choco?',
    a: 'INCH-CUT Coffee ialah kopi pracampuran dengan ekstrak Garcinia Cambogia, Senna, Hoodia Gordonii dan Kodija Cordion (kotak hijau gelap). INCH-CUT Choco pula ialah minuman koko pracampuran dengan ekstrak Senna, Curcuma, Garcinia Cambogia, Hoodia Gordonii dan Kodija Cordion (kotak kuning keemasan).',
  },
  {
    q: '3. Berapa sachet dalam satu kotak?',
    a: 'Setiap kotak mengandungi 10 sachet dengan berat 25g setiap sachet (jumlah berat bersih 250g sekotak).',
  },
  {
    q: '4. Berapakah harga INCH-CUT?',
    a: 'Harga rasmi ialah RM39 untuk 1 kotak (Pakej Percubaan), RM70 untuk 2 kotak (Pakej Jimat) dan RM90 untuk 3 kotak (Pakej Kombo). Untuk pesanan 4 kotak ke atas, sila hubungi admin untuk pengesahan harga.',
  },
  {
    q: '5. Bagaimana cara penyediaan?',
    a: 'Sila ikut arahan penyediaan yang dicetak pada label kotak rasmi INCH-CUT. Secara amnya, bancuh satu sachet (25g) dengan air mengikut sukatan pada pembungkusan dan jangan melebihi saranan harian pada label.',
  },
  {
    q: '6. Siapakah yang perlu mendapatkan nasihat doktor sebelum mengambil produk?',
    a: 'Ibu hamil, ibu menyusukan anak, individu di bawah umur 18 tahun, individu yang mempunyai masalah kesihatan kronik atau sedang mengambil ubat-ubatan berjadual dinasihatkan mendapatkan nasihat doktor terlebih dahulu sebelum mengambil sebarang minuman pracampuran.',
  },
  {
    q: '7. Bagaimana cara membuat pesanan?',
    a: 'Pilih pakej dan kombinasi perisa pilihan anda, lengkapkan maklumat penghantaran pada borang pesanan di bawah, kemudian klik butang sahkan pesanan atau terus hantar mesej tempahan automatik ke WhatsApp admin (011-26077607).',
  },
  {
    q: '8. Adakah pembayaran COD tersedia?',
    a: 'Ya, pilihan COD (Cash on Delivery) sampai depan pintu rumah tersedia di kawasan terpilih. Ketersediaan liputan COD dan caj penghantaran mengikut poskod akan disahkan oleh admin sebelum penghantaran dibuat.',
  },
];

export function PricingFaqSection({
  catalog,
  selectedCoffeeQty,
  selectedChocoQty,
  onSelectPreset,
  onGoToOrderForm,
}: PricingFaqSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const unit3 = Math.round(catalog.box3Price / 3);

  const packages: {
    boxCount: 1 | 2 | 3;
    title: string;
    subtitle: string;
    price: number;
    badge?: string;
    presets: FlavourPreset[];
  }[] = [
    {
      boxCount: 1,
      title: 'PAKEJ PERCUBAAN',
      subtitle: '1 BOX · 10 Sachet (250g)',
      price: catalog.box1Price,
      presets: FLAVOUR_PRESETS.filter((p) => p.boxCount === 1),
    },
    {
      boxCount: 2,
      title: 'PAKEJ JIMAT',
      subtitle: '2 BOX · 20 Sachet (500g)',
      price: catalog.box2Price,
      presets: FLAVOUR_PRESETS.filter((p) => p.boxCount === 2),
    },
    {
      boxCount: 3,
      title: 'PAKEJ KOMBO',
      subtitle: `3 BOX · RM${unit3}/kotak`,
      price: catalog.box3Price,
      badge: 'PALING JIMAT',
      presets: FLAVOUR_PRESETS.filter((p) => p.boxCount === 3),
    },
  ];

  return (
    <>
      {/* SECTION 7: OFFER & PRICING */}
      <section id="pakej" className="bg-[#593626] text-[#FFF9F0] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-12 sm:mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C99460] mb-3">
              Harga Rasmi &amp; Campuran Perisa
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FFF9F0]"
              style={{ textWrap: 'balance' }}
            >
              PILIH PAKEJ YANG PALING SESUAI!
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#E9D6BC] leading-relaxed">
              Pilih gabungan perisa Coffee atau Choco terus daripada kad pakej di bawah — kuantiti dan jumlah harga akan dikira secara automatik dalam borang tempahan.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {packages.map((pkg) => {
              const isSelectedBoxCount = selectedCoffeeQty + selectedChocoQty === pkg.boxCount;
              const isCombo = pkg.boxCount === 3;

              return (
                <div
                  key={pkg.boxCount}
                  className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                    isCombo
                      ? 'bg-[#2B1711] border-2 border-[#C99460] shadow-xl'
                      : 'bg-[#2B1711]/75 border border-[#C99460]/25'
                  } ${isSelectedBoxCount ? 'ring-2 ring-[#FFF9F0]/60' : ''}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4 min-h-[24px]">
                      <span className="text-xs font-semibold tracking-[0.16em] text-[#C99460]">
                        {pkg.title}
                      </span>
                      {pkg.badge && (
                        <span className="text-[11px] font-bold tracking-wider px-2.5 py-1 rounded bg-[#C99460] text-[#2B1711] whitespace-nowrap">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <div className="mb-2 flex items-baseline gap-2">
                      <span className="font-display text-4xl sm:text-5xl font-bold text-[#FFF9F0] font-mono-num">
                        RM{pkg.price}
                      </span>
                      <span className="text-sm text-[#E9D6BC]">
                        / {pkg.boxCount} BOX
                      </span>
                    </div>

                    <p className="text-xs text-[#E9D6BC]/80 mb-6 pb-5 border-b border-[#C99460]/20">
                      {pkg.subtitle}
                    </p>

                    <p className="text-xs font-semibold uppercase tracking-wider text-[#E9D6BC] mb-3">
                      Pilih Campuran Perisa:
                    </p>

                    <div className="space-y-2.5 mb-6">
                      {pkg.presets.map((preset) => {
                        const active =
                          selectedCoffeeQty === preset.coffeeQty &&
                          selectedChocoQty === preset.chocoQty;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onSelectPreset(preset.coffeeQty, preset.chocoQty)}
                            className={`w-full px-4 py-2.5 rounded-lg text-left text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#C99460] text-[#2B1711] font-semibold'
                                : 'bg-[#593626]/65 text-[#FFF9F0] hover:bg-[#593626] border border-[#C99460]/20'
                            }`}
                          >
                            <span>{preset.label}</span>
                            <span className="font-mono-num text-xs opacity-85">
                              RM{pkg.price}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const fallback = pkg.presets[pkg.presets.length - 1];
                      if (!isSelectedBoxCount && fallback) {
                        onSelectPreset(fallback.coffeeQty, fallback.chocoQty);
                      } else {
                        onGoToOrderForm();
                      }
                    }}
                    className={`w-full py-3.5 px-5 rounded-lg font-semibold text-sm transition-all cursor-pointer whitespace-nowrap ${
                      isCombo
                        ? 'bg-[#C99460] text-[#2B1711] hover:bg-[#d8a776]'
                        : 'bg-[#FFF9F0] text-[#2B1711] hover:bg-[#E9D6BC]'
                    }`}
                  >
                    Pilih Pakej {pkg.boxCount} Kotak
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: FAQ */}
      <section id="soalan-lazim" className="bg-[#E9D6BC] text-[#2B1711] py-20 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
              Maklumat &amp; Panduan Pembeli
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold text-[#2B1711]"
              style={{ textWrap: 'balance' }}
            >
              SOALAN LAZIM
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FFF9F0]/80 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#2B1711]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#966344] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 pt-1 text-sm sm:text-base text-[#593626] leading-relaxed border-t border-[#966344]/10">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 9: FINAL CTA */}
      <section className="bg-[#2B1711] text-[#FFF9F0] py-16 sm:py-20 border-b border-[#C99460]/15">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FFF9F0] mb-4"
            style={{ textWrap: 'balance' }}
          >
            DAH PILIH PERISA KEGEMARAN ANDA?
          </h2>
          <p className="text-base sm:text-lg text-[#E9D6BC] max-w-2xl mx-auto mb-8">
            Pilih Coffee atau Choco dan buat pesanan INCH-CUT dengan mudah.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-9">
            <div className="bg-[#593626]/55 border border-[#C99460]/25 rounded-xl py-4 px-5">
              <div className="text-xs text-[#C99460] font-semibold">1 BOX</div>
              <div className="font-display text-2xl font-bold font-mono-num text-[#FFF9F0] mt-1">
                RM{catalog.box1Price}
              </div>
            </div>
            <div className="bg-[#593626]/55 border border-[#C99460]/25 rounded-xl py-4 px-5">
              <div className="text-xs text-[#C99460] font-semibold">2 BOX</div>
              <div className="font-display text-2xl font-bold font-mono-num text-[#FFF9F0] mt-1">
                RM{catalog.box2Price}
              </div>
            </div>
            <div className="bg-[#593626]/80 border border-[#C99460] rounded-xl py-4 px-5">
              <div className="text-xs text-[#C99460] font-semibold">3 BOX · PALING JIMAT</div>
              <div className="font-display text-2xl font-bold font-mono-num text-[#FFF9F0] mt-1">
                RM{catalog.box3Price}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToOrderForm}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-lg bg-[#C99460] text-[#2B1711] font-bold text-base hover:bg-[#d8a776] active:scale-[0.98] transition-all shadow-lg cursor-pointer whitespace-nowrap"
          >
            <span>TEMPAH SEKARANG!</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </section>
    </>
  );
}
