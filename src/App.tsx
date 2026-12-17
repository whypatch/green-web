/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OwnerPortalModal } from './components/OwnerPortalModal';
import { QuoteSection } from './components/QuoteSection';
import { RebatesAndAboutSection } from './components/RebatesAndAboutSection';
import { ServicesSection } from './components/ServicesSection';
import { COMPANY_INFO, ServiceId } from './data/catalog';
import { auth } from './lib/firebase';

export default function App() {
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>(['attic-insulation']);
  const [prefillNote, setPrefillNote] = useState<string>('');
  const [facebookUrl, setFacebookUrl] = useState<string>(COMPANY_INFO.facebookUrl);
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerPortalOpen, setOwnerPortalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.toLowerCase();
    return params.get('portal') === '1' || hash === '#login' || hash === '#owner' || hash === '#portal';
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const isOwnerSignedIn = Boolean(ownerToken);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/site-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { facebookUrl?: string } | null) => {
        if (active && data?.facebookUrl) {
          setFacebookUrl(data.facebookUrl);
        }
      })
      .catch(() => {
        // Keep default fallback from catalog
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleService = (serviceId: ServiceId) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((item) => item !== serviceId) : [...prev, serviceId],
    );
  };

  const handleSelectServiceForQuote = (serviceId: ServiceId) => {
    setSelectedServices((prev) => (prev.includes(serviceId) ? prev : [...prev, serviceId]));
    scrollToSection('#quote');
  };

  const handleSelectMaterialForQuote = (materialName: string) => {
    setPrefillNote(`Preferred insulation material: ${materialName}. `);
    scrollToSection('#quote');
  };

  const handleRequestSimilarQuote = (serviceId: ServiceId, projectTitle: string) => {
    setSelectedServices((prev) => (prev.includes(serviceId) ? prev : [...prev, serviceId]));
    setPrefillNote(`Interested in a project similar to "${projectTitle}". `);
    scrollToSection('#quote');
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <Header onRequestQuote={() => scrollToSection('#quote')} />

        <main className="flex-1">
          <Hero
            onRequestQuote={() => scrollToSection('#quote')}
            onSelectZoneForQuote={handleSelectServiceForQuote}
          />

          <ServicesSection
            selectedServices={selectedServices}
            onSelectServiceForQuote={handleSelectServiceForQuote}
            onSelectMaterialForQuote={handleSelectMaterialForQuote}
          />

          <GallerySection
            facebookUrl={facebookUrl}
            onRequestSimilarQuote={handleRequestSimilarQuote}
          />

          <RebatesAndAboutSection
            facebookUrl={facebookUrl}
            onRequestQuote={() => scrollToSection('#quote')}
          />

          <QuoteSection
            selectedServices={selectedServices}
            onToggleService={handleToggleService}
            prefillNote={prefillNote}
            currentUser={currentUser}
            authReady={authReady}
          />
        </main>

        <Footer
          facebookUrl={facebookUrl}
          onOpenOwnerPortal={() => setOwnerPortalOpen(true)}
          isTeamSignedIn={isOwnerSignedIn}
        />

        <OwnerPortalModal
          open={ownerPortalOpen}
          onClose={() => setOwnerPortalOpen(false)}
          ownerToken={ownerToken}
          onOwnerLogin={(token) => setOwnerToken(token)}
          onOwnerLogout={() => setOwnerToken(null)}
          facebookUrl={facebookUrl}
          onFacebookUrlChange={setFacebookUrl}
        />
      </div>
    </ErrorBoundary>
  );
}
