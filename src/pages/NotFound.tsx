import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useSeo } from '../lib/seo';
import { crackle } from '../lib/sound';
import { Vinyl, RecordLabel, RecordShadow, Sheen } from '../components/discs/Discs';
import { Tonearm } from '../components/discs/Tonearm';
import { ArrowIcon } from '../components/Icons';
import { FooterCompact } from '../components/layout/Footer';

/** 404 - a scratched record that keeps skipping, and a headline that skips with it. */
export default function NotFound() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const title = t('notFound.title');
  const stutter = t('notFound.stutter');
  const [stuck, setStuck] = useState(!reduced);
  const [replay, setReplay] = useState(0);

  useSeo({ title: `${title} - Lost Art Store`, description: t('notFound.body'), path: '/404', noindex: true });

  useEffect(() => {
    if (reduced) return;
    setStuck(true);
    const id = window.setTimeout(() => setStuck(false), 1700);
    return () => window.clearTimeout(id);
  }, [reduced, replay]);

  return (
    <>
      <main id="main" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-14%] top-[-10%] aspect-square w-[70%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgb(var(--pink-rgb) / .16), rgb(var(--pink-rgb) / 0) 62%)' }}
        />
        <section className="relative mx-auto grid max-w-page grid-cols-1 items-center gap-10 px-5 pb-20 pt-10 md:grid-cols-[repeat(auto-fit,minmax(min(520px,100%),1fr))] md:gap-16 md:px-16 md:pb-28 md:pt-16">
          <div className="relative z-[2] flex flex-col items-start gap-6">
            <p className="eyebrow">{t('notFound.eyebrow')}</p>
            <h1
              className="display m-0 text-[64px] font-black leading-[1.16] md:text-[clamp(72px,9vw,136px)] md:leading-[1.12]"
              aria-label={title}
              onMouseEnter={() => !reduced && !stuck && setReplay((n) => n + 1)}
            >
              <span aria-hidden="true" className="block">
                {stuck ? (
                  <span className="glitch block text-pink" data-text={stutter}>
                    {stutter}
                  </span>
                ) : (
                  <>
                    <span className="block">{title.split(' ').slice(0, -1).join(' ')}</span>
                    <span className="outline-word block">{title.split(' ').slice(-1)[0]}</span>
                  </>
                )}
              </span>
            </h1>
            <p className="m-0 max-w-[460px] text-[14px] leading-[1.6] text-sand md:text-[16px]">{t('notFound.body')}</p>
            <Link
              to="/shop"
              className="btn-pink display inline-flex items-center gap-3 rounded-[40px] px-8 py-[18px] text-[21px] font-black tracking-e06 no-underline md:text-[22px]"
            >
              {t('notFound.cta')} <ArrowIcon size={20} strokeWidth={2.4} />
            </Link>
          </div>

          <div
            className="relative mx-auto aspect-square w-[82%] max-w-[560px] md:w-full"
            onMouseEnter={() => crackle(1.2)}
            aria-hidden="true"
          >
            <RecordShadow shadow="0 0 0 1px #000, 0 40px 100px rgba(0,0,0,.8)" />
            <div className="skip-spin absolute inset-0">
              <Vinyl flat />
              <RecordLabel />
              {/* the scratch */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                <path
                  d="M18 34 Q 40 22 66 30 T 90 58"
                  fill="none"
                  stroke="rgba(242,237,227,.55)"
                  strokeWidth=".45"
                  strokeLinecap="round"
                />
                <path
                  d="M21 36 Q 42 26 64 33"
                  fill="none"
                  stroke="rgba(242,237,227,.25)"
                  strokeWidth=".25"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <Sheen />
            <div className="arm-skip absolute inset-0">
              <Tonearm angle={-8} />
            </div>
          </div>
        </section>
      </main>
      <FooterCompact />
    </>
  );
}
