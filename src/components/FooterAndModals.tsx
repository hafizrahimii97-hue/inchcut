import { MessageCircle, X } from 'lucide-react';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/defaultCatalog';
import type { CatalogSettings, FlavourKey } from '../types/inchCut';

export type ModalType = 'privacy' | 'terms' | { product: FlavourKey } | null;

interface FooterAndModalsProps {
  catalog: CatalogSettings;
  activeModal: ModalType;
  onCloseModal: () => void;
  onOpenModal: (modal: ModalType) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onSelectFlavourForOrder: (flavour: FlavourKey) => void;
}

export function FooterAndModals({
  catalog,
  activeModal,
  onCloseModal,
  onOpenModal,
  onNavigateSection,
  onOpenAdmin,
  onSelectFlavourForOrder,
}: FooterAndModalsProps) {
  const genericWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Assalamualaikum, saya ingin bertanya mengenai produk INCH-CUT.'
  )}`;

  return (
    <>
      {/* SECTION J: FOOTER */}
      <footer className="bg-[#2B1711] text-[#E9D6BC] pt-16 pb-12 border-t border-[#C99460]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#C99460]/15">
            <div className="md:col-span-5 space-y-3">
              <div className="font-display text-2xl font-bold text-[#FFF9F0]">INCH-CUT</div>
              <p className="text-sm text-[#C99460] font-medium">
                Premium Coffee &amp; Chocolate Drink.
              </p>
              <p className="text-sm text-[#E9D6BC]/80 leading-relaxed max-w-sm">
                Minuman pracampuran harian dalam pek 25g x 10 sachet (250g) dengan pilihan perisa INCH-CUT Coffee dan INCH-CUT Choco.
              </p>
              <div className="pt-2 text-sm">
                <span className="text-[#E9D6BC]/70">WhatsApp Rasmi: </span>
                <a
                  href={genericWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-num font-semibold text-[#C99460] hover:underline"
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C99460]">
                Pautan Pantas
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('hero')}
                    className="hover:text-[#FFF9F0] transition-colors cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('produk')}
                    className="hover:text-[#FFF9F0] transition-colors cursor-pointer"
                  >
                    About Product
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('soalan-lazim')}
                    className="hover:text-[#FFF9F0] transition-colors cursor-pointer"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <a
                    href={genericWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FFF9F0] transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C99460]">
                Maklumat Syarikat &amp; Polisi
              </h3>
              <p className="text-xs text-[#E9D6BC]/80 leading-relaxed">
                {catalog.manufacturerInfo}
              </p>
              <ul className="space-y-2 text-sm pt-1">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('privacy')}
                    className="hover:text-[#FFF9F0] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('terms')}
                    className="hover:text-[#FFF9F0] transition-colors cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-xs text-[#C99460]/80 hover:text-[#C99460] transition-colors cursor-pointer pt-1"
                  >
                    Portal Admin INCH-CUT
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9D6BC]/65">
            <span>© {new Date().getFullYear()} INCH-CUT. Hak Cipta Terpelihara.</span>
            <span>Tempahan Rasmi · WhatsApp {WHATSAPP_DISPLAY}</span>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href={genericWaHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hubungi Admin INCH-CUT di WhatsApp"
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#C99460] text-[#2B1711] font-semibold text-xs sm:text-sm shadow-lg shadow-black/30 hover:bg-[#d8a776] hover:scale-[1.03] transition-all"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp Admin</span>
      </a>

      {/* MODALS: PRODUCT DETAIL / PRIVACY / TERMS */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onCloseModal}
        >
          <div
            className="bg-[#FFF9F0] text-[#2B1711] rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Tutup paparan"
              className="absolute top-4 right-4 w-9 h-9 rounded-lg border border-[#966344]/25 flex items-center justify-center text-[#2B1711] hover:bg-[#E9D6BC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {activeModal === 'privacy' && (
              <div className="space-y-4">
                <h3 className="font-display text-2xl font-bold">Privacy Policy</h3>
                <p className="text-sm text-[#593626] leading-relaxed">
                  Maklumat yang anda masukkan dalam borang tempahan INCH-CUT (nama penuh, nombor telefon, alamat penghantaran, negeri dan poskod) digunakan semata-mata untuk tujuan pemprosesan pesanan, pengesahan COD atau penghantaran kurier, serta khidmat pelanggan melalui WhatsApp rasmi ({WHATSAPP_DISPLAY}).
                </p>
                <p className="text-sm text-[#593626] leading-relaxed">
                  Rekod pesanan pelanggan dilindungi dalam pangkalan data dan hanya boleh diakses oleh pentadbir yang diberi kuasa untuk menyemak dan mengemas kini status penghantaran.
                </p>
              </div>
            )}

            {activeModal === 'terms' && (
              <div className="space-y-4">
                <h3 className="font-display text-2xl font-bold">Terms &amp; Conditions</h3>
                <p className="text-sm text-[#593626] leading-relaxed">
                  1. Harga rasmi pakej ialah RM{catalog.box1Price} (1 kotak), RM{catalog.box2Price} (2 kotak) dan RM{catalog.box3Price} (3 kotak). Pesanan 4 kotak ke atas tertakluk kepada pengesahan harga daripada admin.
                </p>
                <p className="text-sm text-[#593626] leading-relaxed">
                  2. Ketersediaan penghantaran COD dan caj penghantaran akan disahkan terlebih dahulu oleh pihak admin mengikut poskod penerima sebelum penghantaran diproses.
                </p>
                <p className="text-sm text-[#593626] leading-relaxed">
                  3. Produk hendaklah disediakan mengikut arahan yang tertera pada pembungkusan rasmi. Sila rujuk doktor sekiranya anda mempunyai keadaan kesihatan tertentu atau sedang hamil/menyusukan anak.
                </p>
              </div>
            )}

            {typeof activeModal === 'object' && 'product' in activeModal && (
              <div className="space-y-5">
                {(() => {
                  const isCoffee = activeModal.product === 'coffee';
                  return (
                    <>
                      <div className="bg-[#2B1711] rounded-xl p-6 flex justify-center">
                        <img
                          src={isCoffee ? catalog.coffeeImageUrl : catalog.chocoImageUrl}
                          alt={isCoffee ? catalog.coffeeTitle : catalog.chocoTitle}
                          referrerPolicy="no-referrer"
                          className="h-56 w-auto object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-mono-num text-[#966344] font-semibold">
                          25g x 10 Sachet (250g) · RM{catalog.box1Price} / Kotak
                        </p>
                        <h3 className="font-display text-2xl font-bold text-[#2B1711] mt-1">
                          {isCoffee ? catalog.coffeeTitle : catalog.chocoTitle}
                        </h3>
                        <p className="text-sm text-[#593626] mt-2 leading-relaxed">
                          {isCoffee ? catalog.coffeeSubtitle : catalog.chocoSubtitle}
                        </p>
                      </div>
                      <div className="bg-[#E9D6BC]/45 rounded-xl p-4 text-xs text-[#593626] space-y-1.5">
                        <div>
                          <strong className="text-[#2B1711]">Kandungan Utama: </strong>
                          {isCoffee
                            ? 'Garcinia Cambogia, Senna, Hoodia Gordonii, Kodija Cordion'
                            : 'Senna, Garcinia Cambogia, Hoodia Gordonii, Curcuma & Kodija Cordion'}
                        </div>
                        <div>
                          <strong className="text-[#2B1711]">Cara Penyediaan: </strong>
                          Ikut arahan rasmi yang tertera pada label kotak fizikal INCH-CUT.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onCloseModal();
                          onSelectFlavourForOrder(activeModal.product);
                        }}
                        className="w-full py-3 px-5 rounded-lg bg-[#C99460] text-[#2B1711] font-bold text-sm hover:bg-[#d8a776] transition-colors cursor-pointer"
                      >
                        Tempah {isCoffee ? 'INCH-CUT Coffee' : 'INCH-CUT Choco'} Sekarang
                      </button>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
