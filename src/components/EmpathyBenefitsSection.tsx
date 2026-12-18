import { Coffee, Layers, PackageCheck, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { CatalogSettings, FlavourKey } from '../types/inchCut';

interface EmpathyBenefitsSectionProps {
  catalog: CatalogSettings;
  onSelectFlavourForOrder: (flavour: FlavourKey) => void;
  onOpenProductDetail: (flavour: FlavourKey) => void;
}

const ROUTINE_CHALLENGES = [
  {
    number: '01',
    title: 'Rutin pemakanan tidak konsisten',
    description:
      'Jadual kerja dan aktiviti harian yang padat sering membuatkan waktu makan dan pengambilan minuman harian tidak menentu.',
  },
  {
    number: '02',
    title: 'Sukar mengekalkan rutin penjagaan diri',
    description:
      'Tanpa pilihan minuman yang praktikal dan mudah dibawa, ramai yang cepat terhenti di pertengahan jalan.',
  },
  {
    number: '03',
    title: 'Mahukan pilihan minuman yang mudah disediakan',
    description:
      'Format sachet individu 25g memudahkan penyediaan pantas di rumah, pejabat atau ketika dalam perjalanan.',
  },
  {
    number: '04',
    title: 'Mahukan variasi minuman Coffee dan Choco',
    description:
      'Tidak perlu terikat dengan satu rasa sahaja — pilih aroma kopi pracampuran atau rasa koko yang kaya.',
  },
];

const KEY_BENEFITS = [
  {
    icon: Coffee,
    title: 'Dua Pilihan Perisa',
    description:
      'Tersedia dalam perisa INCH-CUT Coffee dan INCH-CUT Choco untuk menyesuaikan citarasa harian anda.',
  },
  {
    icon: PackageCheck,
    title: 'Pembungkusan Sachet',
    description:
      'Setiap kotak mengandungi 10 sachet bersaiz 25g (jumlah 250g) yang kemas, bersih dan mudah dibawa ke mana-mana.',
  },
  {
    icon: Layers,
    title: 'Maklumat Kandungan Yang Jelas',
    description:
      'Senarai ramuan utama dan berat bersih dicetak secara telus pada bahagian hadapan setiap kotak rasmi.',
  },
  {
    icon: ShoppingBag,
    title: 'Pilihan Pakej Pembelian',
    description:
      'Fleksibel mengikut keperluan — pilih 1 kotak percubaan, 2 kotak jimat atau 3 kotak kombo dengan pilihan perisa campuran.',
  },
];

export function EmpathyBenefitsSection({
  catalog,
  onSelectFlavourForOrder,
  onOpenProductDetail,
}: EmpathyBenefitsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeFlavour, setActiveFlavour] = useState<FlavourKey>('coffee');
  const [imgError, setImgError] = useState<{ coffee?: boolean; choco?: boolean }>({});

  const activeData =
    activeFlavour === 'coffee'
      ? {
          key: 'coffee' as FlavourKey,
          title: catalog.coffeeTitle,
          subtitle: catalog.coffeeSubtitle,
          imageUrl: catalog.coffeeImageUrl,
          labelText: 'KOPI PRACAMPURAN · 25g x 10 Sachet (250g)',
          ingredients: ['Garcinia Cambogia', 'Senna', 'Hoodia Gordonii', 'Kodija Cordion'],
        }
      : {
          key: 'choco' as FlavourKey,
          title: catalog.chocoTitle,
          subtitle: catalog.chocoSubtitle,
          imageUrl: catalog.chocoImageUrl,
          labelText: 'MINUMAN KOKO PRACAMPURAN · 25g x 10 Sachet (250g)',
          ingredients: ['Senna', 'Garcinia Cambogia', 'Hoodia Gordonii', 'Curcuma & Kodija Cordion'],
        };

  return (
    <>
      {/* SECTION 2: MASALAH & EMPATI */}
      <section className="bg-[#E9D6BC] text-[#2B1711] py-20 sm:py-24 border-b border-[#966344]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-12 sm:mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
              Realiti Harian
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight text-[#2B1711]"
              style={{ textWrap: 'balance' }}
            >
              ADA KALANYA, MENJAGA RUTIN PEMAKANAN BUKAN MUDAH.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {ROUTINE_CHALLENGES.map((item, idx) => (
              <motion.article
                key={item.number}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-3 text-xs font-mono-num font-semibold text-[#966344] mb-3">
                    <span>{item.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>SITUASI PELANGGAN</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#2B1711] mb-3">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#593626] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: SOLUTION & PRODUCT INTRODUCTION */}
      <section id="produk" className="bg-[#FFF9F0] text-[#2B1711] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="max-w-2xl"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
                Pengenalan Produk Rasmi
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B1711]"
                style={{ textWrap: 'balance' }}
              >
                INI DIA INCH-CUT!
              </h2>
              <p className="mt-4 text-base text-[#593626] leading-relaxed">
                Minuman pracampuran harian dalam dua perisa berbeza — Coffee dan Choco — dibungkus kemas sebanyak 25g x 10 sachet (250g) setiap kotak.
              </p>
            </motion.div>

            {/* Interactive Flavour Transition Switcher */}
            <div
              role="tablist"
              aria-label="Tukar paparan fokus perisa INCH-CUT"
              className="inline-flex items-center p-1 bg-[#E9D6BC] rounded-lg border border-[#966344]/20 self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeFlavour === 'coffee'}
                onClick={() => setActiveFlavour('coffee')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                  activeFlavour === 'coffee'
                    ? 'bg-[#2B1711] text-[#FFF9F0] shadow-sm'
                    : 'text-[#593626] hover:text-[#2B1711]'
                }`}
              >
                INCH-CUT Coffee
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeFlavour === 'choco'}
                onClick={() => setActiveFlavour('choco')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                  activeFlavour === 'choco'
                    ? 'bg-[#2B1711] text-[#FFF9F0] shadow-sm'
                    : 'text-[#593626] hover:text-[#2B1711]'
                }`}
              >
                INCH-CUT Choco
              </button>
            </div>
          </div>

          {/* Interactive 3D Product Transition Spotlight */}
          <div className="mb-12 bg-[#2B1711] text-[#FFF9F0] rounded-2xl p-6 sm:p-10 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeData.key}
                initial={shouldReduceMotion ? false : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: -18 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-5 flex justify-center">
                  <motion.div
                    whileHover={shouldReduceMotion ? undefined : { rotateY: 6, scale: 1.03 }}
                    transition={{ duration: 0.25 }}
                    className="w-52 sm:w-64 aspect-[609/1022] drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)]"
                  >
                    {!imgError[activeData.key] ? (
                      <img
                        src={activeData.imageUrl}
                        alt={`Paparan produk ${activeData.title}`}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError((prev) => ({ ...prev, [activeData.key]: true }))}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full rounded-lg bg-[#593626] flex items-center justify-center p-6 text-center">
                        <span className="font-display text-2xl font-bold text-[#C99460]">
                          {activeData.title}
                        </span>
                      </div>
                    )}
                  </motion.div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <p className="text-xs font-mono-num tracking-widest text-[#C99460]">
                    {activeData.labelText}
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#FFF9F0]">
                    {activeData.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#E9D6BC] leading-relaxed max-w-2xl">
                    {activeData.subtitle}
                  </p>
                  <div className="text-xs sm:text-sm text-[#E9D6BC]/90">
                    <span className="text-[#C99460] font-semibold">Ramuan utama pada label: </span>
                    {activeData.ingredients.join(' · ')}
                  </div>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenProductDetail(activeData.key)}
                      className="px-5 py-3 rounded-lg bg-[#C99460] text-[#2B1711] text-sm font-semibold hover:bg-[#d8a776] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      LIHAT PRODUK
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectFlavourForOrder(activeData.key)}
                      className="px-5 py-3 rounded-lg border border-[#FFF9F0]/30 text-[#FFF9F0] text-sm font-medium hover:bg-[#FFF9F0]/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Pilih Perisa Ini ke Borang
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Side-by-Side Official Product Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {(
              [
                {
                  key: 'coffee' as FlavourKey,
                  title: catalog.coffeeTitle,
                  subtitle: catalog.coffeeSubtitle,
                  imageUrl: catalog.coffeeImageUrl,
                  edition: 'Kotak Hijau Gelap & Elemen Biji Kopi',
                },
                {
                  key: 'choco' as FlavourKey,
                  title: catalog.chocoTitle,
                  subtitle: catalog.chocoSubtitle,
                  imageUrl: catalog.chocoImageUrl,
                  edition: 'Kotak Kuning Keemasan & Elemen Coklat',
                },
              ] as const
            ).map((product) => (
              <motion.div
                key={product.key}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45 }}
                className="bg-[#E9D6BC]/45 border border-[#966344]/20 rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:-translate-y-0.5 transition-transform"
              >
                <div>
                  <div className="bg-[#2B1711] rounded-xl p-6 sm:p-8 flex items-center justify-center mb-6">
                    {!imgError[product.key] ? (
                      <img
                        src={product.imageUrl}
                        alt={`${product.title} — 25g x 10 sachet (250g)`}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError((prev) => ({ ...prev, [product.key]: true }))}
                        className="h-64 sm:h-72 w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)]"
                      />
                    ) : (
                      <div className="h-64 flex items-center justify-center text-[#C99460] font-display text-2xl font-bold">
                        {product.title}
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-[#966344] font-medium mb-2 flex items-center gap-2">
                    <span>{product.edition}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">25g x 10 sachet (250g)</span>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-[#2B1711] mb-2">
                    {product.title}
                  </h3>
                  <p className="text-sm text-[#593626] leading-relaxed mb-6">{product.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#966344]/15">
                  <span className="font-mono-num text-lg font-bold text-[#2B1711]">
                    RM{catalog.box1Price} <span className="text-xs font-normal text-[#593626]">/ kotak</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProductDetail(product.key)}
                      className="px-4 py-2.5 rounded-lg border border-[#593626]/30 text-[#2B1711] text-xs sm:text-sm font-semibold hover:bg-[#593626]/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      LIHAT PRODUK
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectFlavourForOrder(product.key)}
                      className="px-4 py-2.5 rounded-lg bg-[#C99460] text-[#2B1711] text-xs sm:text-sm font-semibold hover:bg-[#d8a776] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Tempah
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: KEY BENEFITS */}
      <section className="bg-[#E9D6BC] text-[#2B1711] py-20 sm:py-24 border-y border-[#966344]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mb-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
              Ciri Produk
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold text-[#2B1711]"
              style={{ textWrap: 'balance' }}
            >
              KENAPA KENALI INCH-CUT?
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {KEY_BENEFITS.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-6 flex flex-col gap-4"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#2B1711] text-[#C99460] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#2B1711]">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-[#593626] leading-relaxed">{benefit.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
