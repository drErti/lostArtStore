import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { scrollToId } from '../lib/scroll';
import { useSeo } from '../lib/seo';
import { Hero } from './home/Hero';
import { Marquee } from './home/Marquee';
import { Formats, HiFi, NewIn, Stats } from './home/Sections';
import { Footer } from '../components/layout/Footer';

export default function Home() {
  const { t } = useTranslation();
  useSeo({ title: t('seo.homeTitle'), description: t('seo.homeDescription'), path: '/' });
  // Links like /#crates or /#fresh: scroll there once the page transition has opened.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => scrollToId(decodeURIComponent(hash.slice(1))), 650);
    return () => window.clearTimeout(id);
  }, [hash]);
  return (
    <>
      <main id="main">
        <Hero />
        <Marquee />
        <NewIn />
        <Formats />
        <HiFi />
        <Stats />
      </main>
      <Footer />
    </>
  );
}
