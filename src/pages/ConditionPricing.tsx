import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { CONDITIONS } from '../lib/filters';
import { conditionLabels } from '../lib/format';
import { tx } from '../lib/i18nText';
import { useSeo } from '../lib/seo';
import { Footer } from '../components/layout/Footer';
import { PageHead } from '../components/PageHead';
import type { Condition } from '../data/products';

/** How worn each grade looks, drawn as a record: more scuffs, duller sheen. */
const WEAR: Record<Condition, number> = { sealed: 0, 'like-new': 1, good: 3, fair: 6 };

function GradeRecord({ grade }: { grade: Condition }) {
  const wear = WEAR[grade];
  return (
    <div className="relative aspect-square w-[88px] flex-none md:w-[120px]" aria-hidden="true">
      <div className="spinner-slow absolute inset-0">
        <div
          className="disc lp absolute inset-0 rounded-full"
          style={
            {
              '--lbl': grade === 'sealed' ? 'var(--pink)' : '#2B5630',
              filter: `saturate(${1 - wear * 0.08})`,
            } as CSSProperties
          }
        />
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
          {Array.from({ length: wear }, (_, i) => {
            const a = (i * 67) % 360;
            const r = 38 - (i % 3) * 5;
            const x1 = 50 + r * Math.cos((a * Math.PI) / 180);
            const y1 = 50 + r * Math.sin((a * Math.PI) / 180);
            const x2 = 50 + r * Math.cos(((a + 28) * Math.PI) / 180);
            const y2 = 50 + r * Math.sin(((a + 28) * Math.PI) / 180);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(242,237,227,.35)"
                strokeWidth=".5"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      </div>
      {grade === 'sealed' && (
        <div className="absolute inset-[-4%] rounded-[6px] border border-[rgba(255,255,255,.18)] bg-[linear-gradient(125deg,rgba(255,255,255,.14),rgba(255,255,255,0)_40%,rgba(255,255,255,.08)_70%,rgba(255,255,255,0))]" />
      )}
    </div>
  );
}

export default function ConditionPricing() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useSeo({
    title: `${t('conditionPage.title')} — Lost Art Store`,
    description: t('conditionPage.intro'),
    path: '/condition-pricing',
  });

  return (
    <>
      <main id="main">
        <PageHead
          eyebrow={t('conditionPage.eyebrow')}
          title={t('conditionPage.title')}
          intro={t('conditionPage.intro')}
        />

        <section className="mx-auto max-w-page px-5 pb-16 md:px-16 md:pb-24" aria-labelledby="grades-title">
          <h2 id="grades-title" className="eyebrow mb-6 md:mb-8">
            {t('conditionPage.gradesTitle')}
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 border-t border-hair-14 p-0 md:grid-cols-2">
            {CONDITIONS.map((c, i) => (
              <li
                key={c}
                className="flex items-center gap-5 border-b border-hair-14 py-6 md:gap-8 md:py-8 md:pr-10 md:[&:nth-child(even)]:border-l md:[&:nth-child(even)]:pl-10"
              >
                <GradeRecord grade={c} />
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] text-ash md:text-[13px]">0{i + 1}</span>
                  <h3 className="display m-0 text-[36px] font-black leading-none md:text-[52px]">
                    {tx(conditionLabels[c], lang)}
                  </h3>
                  <p className="m-0 max-w-[420px] text-[13px] leading-[1.6] text-sand md:text-[14px]">
                    {t(`conditionPage.grades.${c}` as 'conditionPage.grades.sealed')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-hair-12 bg-night-2">
          <div className="mx-auto grid max-w-page grid-cols-1 gap-12 px-5 py-14 md:grid-cols-2 md:gap-20 md:px-16 md:py-24">
            <div className="flex flex-col gap-4 border-l border-hair-18 pl-6">
              <h2 className="display m-0 text-[40px] font-black leading-none md:text-[56px]">
                {t('conditionPage.rarityTitle')}
              </h2>
              <p className="m-0 max-w-[480px] text-[14px] leading-[1.6] text-sand md:text-[15px]">
                {t('conditionPage.rarityBody')}
              </p>
            </div>
            <div className="flex flex-col gap-4 border-l border-hair-18 pl-6">
              <h2 className="display m-0 text-[40px] font-black leading-none md:text-[56px]">
                {t('conditionPage.photosTitle')}
              </h2>
              <p className="m-0 max-w-[480px] text-[14px] leading-[1.6] text-sand md:text-[15px]">
                {t('conditionPage.photosBody')}
              </p>
              <p className="m-0 -rotate-2 font-hand text-[26px] text-pink md:text-[30px]">{t('footer.goodText')}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
