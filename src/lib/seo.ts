import { useEffect } from 'react';
import { shop } from '../config/shop';

interface Seo {
  title: string;
  description: string;
  path: string;
  /** Absolute or root-relative image for Open Graph. */
  image?: string;
  type?: 'website' | 'product';
  jsonLd?: Record<string, unknown> | null;
  noindex?: boolean;
}

const abs = (url: string) => (/^https?:/.test(url) ? url : `${shop.url}${url.startsWith('/') ? '' : '/'}${url}`);

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Per-page <title>, meta description, canonical, Open Graph and JSON-LD. */
export function useSeo({ title, description, path, image = '/og.jpg', type = 'website', jsonLd, noindex }: Seo) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex' : 'index,follow');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type === 'product' ? 'product' : 'website');
    setMeta('property', 'og:url', abs(path));
    setMeta('property', 'og:image', abs(image));
    setMeta('property', 'og:locale', document.documentElement.lang === 'en' ? 'en_GB' : 'sq_AL');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', abs(image));
    setLink('canonical', abs(path));

    const id = 'page-jsonld';
    document.getElementById(id)?.remove();
    if (ld) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = id;
      s.text = ld;
      document.head.appendChild(s);
    }
  }, [title, description, path, image, type, ld, noindex]);
}

export const absoluteUrl = abs;
