import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { EmpathyBenefitsSection } from './components/EmpathyBenefitsSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FooterAndModals, type ModalType } from './components/FooterAndModals';
import { HeroSection } from './components/HeroSection';
import { IngredientsTrustSection } from './components/IngredientsTrustSection';
import { Navbar } from './components/Navbar';
import { OrderSection } from './components/OrderSection';
import { PricingFaqSection } from './components/PricingFaqSection';
import { DEFAULT_CATALOG, DEFAULT_TESTIMONIALS } from './data/defaultCatalog';
import { testFirestoreConnection } from './firebase';
import { fetchCatalogSettings, fetchPublishedTestimonials } from './services/inchCutService';
import type { CatalogSettings, FlavourKey, TestimonialItem } from './types/inchCut';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#/admin' ||
    window.location.pathname === '/admin'
  );
}

export default function App() {
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>(() =>
    isAdminLocation() ? 'admin' : 'storefront'
  );
  const [catalog, setCatalog] = useState<CatalogSettings>(DEFAULT_CATALOG);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [coffeeQty, setCoffeeQty] = useState<number>(1);
  const [chocoQty, setChocoQty] = useState<number>(0);
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const loadTestimonials = useCallback(async () => {
    const rows = await fetchPublishedTestimonials();
    setTestimonials(rows.length > 0 ? rows : DEFAULT_TESTIMONIALS);
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    fetchCatalogSettings().then(setCatalog);
    loadTestimonials();
  }, [loadTestimonials]);

  useEffect(() => {
    const handleHashChange = () => {
      setViewMode(isAdminLocation() ? 'admin' : 'storefront');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectFlavourForOrder = (flavour: FlavourKey) => {
    if (flavour === 'coffee') {
      setCoffeeQty(1);
      setChocoQty(0);
    } else {
      setCoffeeQty(0);
      setChocoQty(1);
    }
    scrollToSection('tempah');
  };

  const handleSelectPreset = (nextCoffee: number, nextChoco: number) => {
    setCoffeeQty(nextCoffee);
    setChocoQty(nextChoco);
    scrollToSection('tempah');
  };

  const handleOpenAdmin = () => {
    window.location.hash = '#/admin';
    setViewMode('admin');
    window.scrollTo({ top: 0 });
  };

  const handleBackToStorefront = () => {
    if (window.location.hash === '#/admin') {
      window.location.hash = '';
    }
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    }
    setViewMode('storefront');
    window.scrollTo({ top: 0 });
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {viewMode === 'admin' ? (
          <AdminDashboard
            catalog={catalog}
            onCatalogUpdated={setCatalog}
            onTestimonialsUpdated={loadTestimonials}
            onBackToStorefront={handleBackToStorefront}
          />
        ) : (
          <div className="min-h-screen flex flex-col bg-[#E9D6BC] text-[#2B1711]">
            <Navbar onNavigateSection={scrollToSection} />

            <main className="flex-1">
              <HeroSection
                catalog={catalog}
                onOrderClick={() => scrollToSection('tempah')}
                onExploreClick={() => scrollToSection('produk')}
              />

              <EmpathyBenefitsSection
                catalog={catalog}
                onSelectFlavourForOrder={handleSelectFlavourForOrder}
                onOpenProductDetail={(flavour) => setActiveModal({ product: flavour })}
              />

              <IngredientsTrustSection
                catalog={catalog}
                testimonials={testimonials}
              />

              <PricingFaqSection
                catalog={catalog}
                selectedCoffeeQty={coffeeQty}
                selectedChocoQty={chocoQty}
                onSelectPreset={handleSelectPreset}
                onGoToOrderForm={() => scrollToSection('tempah')}
              />

              <OrderSection
                catalog={catalog}
                coffeeQty={coffeeQty}
                chocoQty={chocoQty}
                onChangeCoffeeQty={setCoffeeQty}
                onChangeChocoQty={setChocoQty}
              />
            </main>

            <FooterAndModals
              catalog={catalog}
              activeModal={activeModal}
              onCloseModal={() => setActiveModal(null)}
              onOpenModal={setActiveModal}
              onNavigateSection={scrollToSection}
              onOpenAdmin={handleOpenAdmin}
              onSelectFlavourForOrder={handleSelectFlavourForOrder}
            />
          </div>
        )}
      </MotionConfig>
    </ErrorBoundary>
  );
}
