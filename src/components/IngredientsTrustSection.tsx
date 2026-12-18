import {
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Info,
  MessageCircle,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { CatalogSettings, FlavourKey, TestimonialItem } from '../types/inchCut';

interface IngredientsTrustSectionProps {
  catalog: CatalogSettings;
  testimonials: TestimonialItem[];
}

interface IngredientCardData {
  name: string;
  originNote: string;
  svgType: 'garcinia' | 'senna' | 'hoodia' | 'coffee' | 'cocoa';
}

const COFFEE_INGREDIENTS: IngredientCardData[] = [
  {
    name: 'Garcinia Cambogia',
    originNote: 'Ekstrak buah tropika yang disenaraikan pada label hadapan INCH-CUT Coffee.',
    svgType: 'garcinia',
  },
  {
    name: 'Senna',
    originNote: 'Ekstrak daun botani dalam formulasi pracampuran kopi harian.',
    svgType: 'senna',
  },
  {
    name: 'Hoodia Gordonii',
    originNote: 'Ekstrak tumbuhan gurun yang digabungkan bersama campuran kopi pracampuran.',
    svgType: 'hoodia',
  },
];

const CHOCO_INGREDIENTS: IngredientCardData[] = [
  {
    name: 'Senna',
    originNote: 'Ekstrak daun botani yang menjadi salah satu bahan teras INCH-CUT Choco.',
    svgType: 'senna',
  },
  {
    name: 'Garcinia Cambogia',
    originNote: 'Ekstrak buah tropika yang dipadankan dengan asas minuman koko.',
    svgType: 'garcinia',
  },
  {
    name: 'Hoodia Gordonii',
    originNote: 'Ekstrak tumbuhan bersama Curcuma & Kodija Cordion seperti tertera pada kotak.',
    svgType: 'hoodia',
  },
];

function IngredientIllustration({ type }: { type: IngredientCardData['svgType'] }) {
  return (
    <div className="w-14 h-14 rounded-xl bg-[#2B1711] text-[#C99460] flex items-center justify-center shrink-0">
      {type === 'garcinia' && (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" aria-hidden="true">
          <path
            d="M24 10C15 10 10 17 10 25C10 33 16 38 24 38C32 38 38 33 38 25C38 17 33 10 24 10Z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path d="M24 10V38M17 13C15 20 15 29 18 36M31 13C33 20 33 29 30 36" stroke="currentColor" strokeWidth="1.6" />
          <path d="M24 10C24 7 27 5 30 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
      {type === 'senna' && (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" aria-hidden="true">
          <path d="M24 39V11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 15C18 13 13 15 12 20C17 22 21 20 24 15Z" stroke="currentColor" strokeWidth="1.9" />
          <path d="M24 22C30 20 35 22 36 27C31 29 27 27 24 22Z" stroke="currentColor" strokeWidth="1.9" />
          <path d="M24 29C18 27 13 29 12 34C17 36 21 34 24 29Z" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      )}
      {(type === 'hoodia' || type === 'coffee' || type === 'cocoa') && (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" aria-hidden="true">
          <path
            d="M24 9C19 9 16 14 16 21V36H32V21C32 14 29 9 24 9Z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path d="M24 9V36M16 24H11M32 24H37" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

export function IngredientsTrustSection({
  catalog,
  testimonials,
}: IngredientsTrustSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [tab, setTab] = useState<FlavourKey>('coffee');
  const [carouselIdx, setCarouselIdx] = useState(0);

  const items = tab === 'coffee' ? COFFEE_INGREDIENTS : CHOCO_INGREDIENTS;
  const safeTestimonials = testimonials.length > 0 ? testimonials : [];
  const activeIndex = safeTestimonials.length > 0 ? carouselIdx % safeTestimonials.length : 0;

  const handlePrev = () => {
    if (safeTestimonials.length === 0) return;
    setCarouselIdx((prev) => (prev - 1 + safeTestimonials.length) % safeTestimonials.length);
  };

  const handleNext = () => {
    if (safeTestimonials.length === 0) return;
    setCarouselIdx((prev) => (prev + 1) % safeTestimonials.length);
  };

  return (
    <>
      {/* SECTION 5: INGREDIENTS & TRUST */}
      <section id="kandungan" className="bg-[#FFF9F0] text-[#2B1711] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
                Ketelusan Bahan &amp; Maklumat Rasmi
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold text-[#2B1711]"
                style={{ textWrap: 'balance' }}
              >
                KENALI KANDUNGAN INCH-CUT
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#593626] leading-relaxed">
                Senarai bahan berdasarkan maklumat yang tertera pada kotak rasmi INCH-CUT Coffee dan INCH-CUT Choco.
              </p>
            </motion.div>

            <div
              role="tablist"
              aria-label="Pilih senarai kandungan perisa"
              className="inline-flex items-center p-1 bg-[#E9D6BC] rounded-lg border border-[#966344]/20 self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'coffee'}
                onClick={() => setTab('coffee')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                  tab === 'coffee'
                    ? 'bg-[#2B1711] text-[#FFF9F0]'
                    : 'text-[#593626] hover:text-[#2B1711]'
                }`}
              >
                Bahan COFFEE
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'choco'}
                onClick={() => setTab('choco')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                  tab === 'choco'
                    ? 'bg-[#2B1711] text-[#FFF9F0]'
                    : 'text-[#593626] hover:text-[#2B1711]'
                }`}
              >
                Bahan CHOCO
              </button>
            </div>
          </div>

          {/* 3 Main Ingredients Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {items.map((ing) => (
              <div
                key={`${tab}-${ing.name}`}
                className="bg-[#E9D6BC]/40 border border-[#966344]/20 rounded-xl p-6 flex items-start gap-4"
              >
                <IngredientIllustration type={ing.svgType} />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#2B1711] mb-1.5">
                    {ing.name}
                  </h3>
                  <p className="text-sm text-[#593626] leading-relaxed">{ing.originNote}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Transparent Trust & Compliance Grid */}
          <div className="bg-[#E9D6BC]/35 border border-[#966344]/25 rounded-2xl p-6 sm:p-8">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#2B1711] mb-6">
              Maklumat Pengilang, Keselamatan &amp; Pengesahan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-[#966344] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#2B1711]">Maklumat Pengilang</h4>
                  <p className="text-sm text-[#593626] mt-1 leading-relaxed">
                    {catalog.manufacturerInfo}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#966344] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#2B1711]">Maklumat Keselamatan</h4>
                  <p className="text-sm text-[#593626] mt-1 leading-relaxed">
                    {catalog.safetyInfo}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-[#966344] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#2B1711]">
                    Status Pendaftaran / Pengesahan
                  </h4>
                  <p className="text-sm text-[#593626] mt-1 leading-relaxed">
                    {catalog.registrationInfo}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-[#966344] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#2B1711]">Maklumat Pensijilan</h4>
                  <p className="text-sm text-[#593626] mt-1 leading-relaxed">
                    {catalog.certificationInfo}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: CUSTOMER TESTIMONIAL CAROUSEL */}
      <section
        id="testimoni"
        className="bg-[#E9D6BC] text-[#2B1711] py-20 sm:py-24 border-t border-[#966344]/15"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
                Perkongsian Pelanggan
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold text-[#2B1711]"
                style={{ textWrap: 'balance' }}
              >
                APA KATA PELANGGAN INCH-CUT?
              </h2>
            </div>

            {safeTestimonials.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Testimoni sebelumnya"
                  className="w-10 h-10 rounded-lg border border-[#593626]/30 bg-[#FFF9F0] text-[#2B1711] flex items-center justify-center hover:bg-[#C99460] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Testimoni seterusnya"
                  className="w-10 h-10 rounded-lg border border-[#593626]/30 bg-[#FFF9F0] text-[#2B1711] flex items-center justify-center hover:bg-[#C99460] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Responsive WhatsApp Testimonial Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {safeTestimonials.map((item, idx) => {
              const isHighlighted = idx === activeIndex;
              const isWhatsApp = item.channel === 'WhatsApp';
              const initial = item.customerName.replace(/^(Puan|Encik|Kak|Cik)\s+/i, '').charAt(0).toUpperCase() || 'I';

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl overflow-hidden flex flex-col justify-between transition-all ${
                    isHighlighted
                      ? 'bg-[#FFF9F0] border border-[#593626]/45 shadow-lg'
                      : 'bg-[#FFF9F0]/90 border border-[#966344]/25 shadow-sm'
                  }`}
                >
                  <div>
                    {/* WhatsApp-style Header */}
                    <div className="bg-[#2B1711] text-[#FFF9F0] px-5 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#C99460] text-[#2B1711] font-bold text-sm flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#FFF9F0] truncate">
                            {item.customerName}
                          </p>
                          <p className="text-[11px] text-[#E9D6BC] flex items-center gap-1 truncate">
                            {isWhatsApp && <MessageCircle className="w-3 h-3 text-[#C99460] shrink-0" />}
                            <span>{isWhatsApp ? 'Chat WhatsApp Pelanggan' : item.channel}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#C99460] text-right shrink-0">
                        {item.flavour.replace('INCH-CUT ', '')}
                      </span>
                    </div>

                    {/* Chat Thread Body */}
                    <div className="bg-[#F4E7D3] p-4 sm:p-5 space-y-3">
                      {item.highlightTag && (
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#593626]">
                          {item.highlightTag}
                        </div>
                      )}

                      {/* Incoming Customer WhatsApp Bubble */}
                      <div className="bg-[#FFF9F0] border border-[#966344]/15 rounded-2xl rounded-tl-sm p-3.5 shadow-xs">
                        <p className="text-sm text-[#2B1711] leading-relaxed">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                        <div className="mt-2 flex items-center justify-end gap-1 text-[11px] text-[#966344]">
                          <span>{item.whatsappTime ?? '10:15 PG'}</span>
                          <CheckCheck className="w-3.5 h-3.5 text-[#593626]" aria-hidden="true" />
                        </div>
                      </div>

                      {/* Outgoing Admin Reply Bubble */}
                      {item.whatsappReply && (
                        <div className="ml-6 bg-[#E9D6BC] border border-[#966344]/20 rounded-2xl rounded-tr-sm p-3">
                          <p className="text-xs text-[#2B1711] leading-relaxed">
                            {item.whatsappReply}
                          </p>
                          <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[#593626]">
                            <span>Admin INCH-CUT</span>
                            <CheckCheck className="w-3 h-3 text-[#593626]" aria-hidden="true" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer: Rating & Customer Location */}
                  <div className="px-5 py-4 bg-[#FFF9F0] border-t border-[#966344]/15 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-xs text-[#2B1711]">{item.flavour}</p>
                      <p className="text-xs text-[#593626] mt-0.5">{item.location}</p>
                    </div>
                    <div
                      className="flex items-center gap-0.5 text-[#C99460] shrink-0"
                      aria-label={`Penilaian ${item.rating} daripada 5 bintang`}
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-3.5 h-3.5 ${
                            starIdx < item.rating ? 'fill-[#C99460]' : 'text-[#E9D6BC]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 text-xs text-[#593626] leading-relaxed">
            {safeTestimonials.some((t) => t.isPlaceholder)
              ? 'Nota ketelusan: Kad bertanda [Placeholder Testimoni] ialah ruang susun atur untuk tangkap layar WhatsApp dan ulasan pelanggan sebenar yang akan dikemas kini oleh admin melalui papan pemuka setelah mendapat kebenaran pelanggan.'
              : 'Perkongsian mesej WhatsApp di atas adalah berdasarkan maklum balas rutin harian pelanggan INCH-CUT Coffee & Choco. Kesan dan pengalaman setiap individu mungkin berbeza mengikut rutin pemakanan masing-masing.'}
          </p>
        </div>
      </section>
    </>
  );
}
