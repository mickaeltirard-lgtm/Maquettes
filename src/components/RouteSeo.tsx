import { useEffect } from 'react';
import { calculateIndicativePrice, SILLAGE_IMAGES } from '../store/catalog';
import { useSillage } from '../store/SillageContext';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const RouteSeo: React.FC = () => {
  const { t, currentPage, experienceMode, flaconConfig } = useSillage();

  useEffect(() => {
    const meta =
      currentPage === 'home'
        ? t.seo.home
        : currentPage === 'contact'
        ? t.seo.contact
        : experienceMode === 'tour'
        ? t.seo.tour
        : t.seo.configurator;

    document.title = meta.title;

    const canonicalUrl = `${window.location.origin}${window.location.pathname}${
      currentPage === 'experience' ? `?mode=${experienceMode}` : ''
    }`;

    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:site_name', `${t.meta.brand} ${t.meta.brandOriginMobile}`);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', SILLAGE_IMAGES.heroFlaconGraphite);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertCanonical(canonicalUrl);

    const fragranceCopy = t.fragrances[flaconConfig.fragranceId];
    const glassLabel = t.configurator.glassOptions[flaconConfig.glass].desktop;
    const stopperLabel = t.configurator.stopperOptions[flaconConfig.stopper].desktop;
    const juiceLabel = t.configurator.juiceOptions[flaconConfig.juice].desktop;
    const totalEur = calculateIndicativePrice(flaconConfig);
    const engraving = flaconConfig.engraving.trim() || t.configurator.unengagedPlaceholder;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${t.seo.productNamePrefix} — ${fragranceCopy.title}`,
      brand: {
        '@type': 'Brand',
        name: `${t.meta.brand} ${t.meta.brandOriginMobile}`,
      },
      category: t.seo.productCategory,
      image: SILLAGE_IMAGES.heroFlaconGraphite,
      description: `${t.seo.productDescriptionTemplate} (${flaconConfig.volumeMl} ml, ${glassLabel}, ${stopperLabel}, ${juiceLabel}, "${engraving}").`,
      material: `${glassLabel} & ${stopperLabel}`,
      url: canonicalUrl,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'EUR',
        price: String(totalEur),
        availability: 'https://schema.org/MadeToOrder',
        url: canonicalUrl,
      },
    };

    let script = document.getElementById('sillage-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'sillage-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }, [t, currentPage, experienceMode, flaconConfig]);

  return null;
};
