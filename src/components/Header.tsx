import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { usePwa } from '../pwa/PwaContext';
import { useSillage } from '../store/SillageContext';
import type { PageRoute } from '../types/sillage';

export const Header: React.FC = () => {
  const { t, currentPage, navigate, preferences, toggleReduceMotion } = useSillage();
  const { isOnline } = usePwa();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    setMobileMenuOpen(false);
    navigate(page);
  };

  const navItems: { id: PageRoute; href: string; label: string }[] = [
    { id: 'home', href: '/', label: t.nav.home },
    { id: 'experience', href: '/experience?mode=configurator', label: t.nav.experience },
    { id: 'contact', href: '/contact', label: t.nav.contact },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, page: PageRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    handleNavClick(page);
  };

  return (
    <header className="border-b border-outline-variant bg-surface">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
        {/* Zone 1: Brand Mark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="flex items-baseline gap-gutter-xs md:gap-gutter-sm text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="font-headline text-title-md md:text-headline-md tracking-tight text-on-surface uppercase whitespace-nowrap shrink-0">
            {t.meta.brand}
          </span>
          <span className="font-mono text-mono-sm uppercase text-outline whitespace-nowrap shrink-0">
            <span className="hidden md:inline">{t.meta.brandOriginDesktop}</span>
            <span className="md:hidden">{t.meta.brandOriginMobile}</span>
          </span>
        </a>

        {/* Zone 2: Desktop Primary Navigation */}
        <nav aria-label={t.nav.ariaLabel} className="hidden md:flex items-center gap-gutter-xl">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`font-label text-label-lg uppercase pb-gutter-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isActive
                    ? 'text-primary border-b border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Connectivity Indicator, PWA Install, Reduce Motion Toggle & Mobile Menu Trigger */}
        <div className="flex items-center gap-gutter-sm md:gap-gutter-md shrink-0">
          <div className="hidden sm:inline-flex items-center gap-gutter-xs">
            <span
              role="status"
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 px-gutter-xs py-0.5 border rounded-xs font-mono text-[11px] uppercase whitespace-nowrap ${
                isOnline
                  ? 'border-outline-variant bg-surface-container-low text-on-surface-variant'
                  : 'border-error bg-surface text-error'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  isOnline
                    ? 'bg-primary'
                    : preferences.reduceMotion
                    ? 'bg-error'
                    : 'bg-error animate-pulse'
                }`}
              />
              {isOnline ? t.pwa.statusOnline : t.pwa.statusOffline}
            </span>
            <PWAInstallButton compact />
          </div>

          <div className="inline-flex items-center gap-gutter-xs md:gap-gutter-sm select-none">
            <span
              id="reduce-motion-label"
              className={`font-mono text-mono-sm uppercase whitespace-nowrap ${
                preferences.reduceMotion ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {t.nav.reduceMotion}
            </span>
            <button
              id="reduce-motion-btn"
              type="button"
              role="switch"
              aria-checked={preferences.reduceMotion}
              aria-labelledby="reduce-motion-label"
              onClick={toggleReduceMotion}
              className={`relative inline-flex items-center w-9 h-5 border rounded-full cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                preferences.reduceMotion
                  ? 'bg-primary border-primary'
                  : 'bg-surface-container border-outline'
              }`}
            >
              <span
                className={`inline-block w-3.5 h-3.5 rounded-full transition-transform duration-state-change ease-state-change ${
                  preferences.reduceMotion
                    ? 'translate-x-4 bg-on-primary'
                    : 'translate-x-0.5 bg-on-surface'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={t.nav.toggleMenuAria}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-outline-variant text-on-surface rounded-xs cursor-pointer hover:border-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Compact Connectivity & Install Utility Rail */}
      <div className="sm:hidden px-gutter-md py-1 border-t border-outline-variant bg-surface-container-low flex items-center justify-between gap-gutter-sm">
        <span
          role="status"
          aria-live="polite"
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase ${
            isOnline ? 'text-on-surface-variant' : 'text-error'
          }`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${
              isOnline
                ? 'bg-primary'
                : preferences.reduceMotion
                ? 'bg-error'
                : 'bg-error animate-pulse'
            }`}
          />
          {isOnline ? t.pwa.statusOnline : t.pwa.statusOffline}
        </span>
        <PWAInstallButton compact />
      </div>

      {/* Mobile Collapsible Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label={t.nav.ariaLabel}
          className="md:hidden px-gutter-md pb-gutter-md pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-md bg-surface"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`font-label text-label-lg uppercase py-gutter-xs whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isActive
                    ? 'text-primary border-b border-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
};
