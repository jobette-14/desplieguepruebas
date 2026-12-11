import { useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { AboutSection } from './components/sections/AboutSection';
import { AnalysisSection } from './components/sections/AnalysisSection';
import { CounterSection } from './components/sections/CounterSection';
import { ObjectiveSection } from './components/sections/ObjectiveSection';
import { OrderForm } from './components/sections/OrderForm';
import { ProductsSection } from './components/sections/ProductsSection';
import { VideoHero } from './components/sections/VideoHero';
import { isSectionId } from './data/navigation';
import type { SectionId } from './types/navigation';

const ANALYSIS_HASHES: ReadonlySet<string> = new Set([
  'fortalezas',
  'debilidades',
]);

function getSectionFromHash(): SectionId {
  const hash = window.location.hash.slice(1);

  if (ANALYSIS_HASHES.has(hash)) {
    return 'analisis';
  }

  return isSectionId(hash) ? hash : 'inicio';
}

function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(
    getSectionFromHash,
  );

  useEffect(() => {
    function handleHashChange(): void {
      setActiveSection(getSectionFromHash());
    }

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="contenedor">
      <Header />
      <Navbar activeSection={activeSection} onNavigate={setActiveSection} />

      <main className="contenido">
        <AboutSection />
        <VideoHero />
        <ObjectiveSection />
        <AnalysisSection />
        <ProductsSection />
        <CounterSection />
        <OrderForm />
      </main>

      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />
      <Footer onNavigate={setActiveSection} />
    </div>
  );
}

export default App;
