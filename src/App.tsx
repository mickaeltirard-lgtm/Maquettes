import { ContextualBanner } from './components/ContextualBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { RouteSeo } from './components/RouteSeo';
import { ContactPage } from './pages/ContactPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { HomePage } from './pages/HomePage';
import { PwaProvider } from './pwa/PwaContext';
import { PwaStatusBar } from './pwa/PwaStatusBar';
import { SillageProvider, useSillage } from './store/SillageContext';
import { ThemeCombinator } from './theme-combinator/ThemeCombinator';

function SillageShell() {
  const { t, currentPage } = useSillage();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <RouteSeo />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-gutter-sm focus:left-gutter-sm focus:z-50 focus:px-gutter-md focus:py-gutter-sm focus:bg-graphite focus:text-celadon focus:border focus:border-celadon focus:font-mono focus:text-mono-sm focus:uppercase focus:rounded-xs"
      >
        {t.nav.skipToMain}
      </a>
      <Header />
      <PwaStatusBar />
      <ContextualBanner />

      <div className="flex-1">
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'experience' && <ExperiencePage />}
        {currentPage === 'contact' && <ContactPage />}
      </div>

      {currentPage === 'home' && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <SillageProvider>
      <PwaProvider>
        <SillageShell />
        <ThemeCombinator />
      </PwaProvider>
    </SillageProvider>
  );
}
