import { useTranslation } from 'react-i18next';
import { shop, type CountryCode } from '../config/shop';
import { tx } from '../lib/i18nText';
import { price } from '../lib/format';
import { useSeo } from '../lib/seo';
import { InstagramIcon } from '../components/Icons';
import { Footer } from '../components/layout/Footer';
import { PageHead } from '../components/PageHead';

const COUNTRIES: CountryCode[] = ['XK', 'AL', 'MK'];

export default function Shipping() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useSeo({ title: `${t('shipping.title')} - Lost Art Store`, description: t('shipping.intro'), path: '/shipping' });

  return (
    <>
      <main id="main">
        <PageHead eyebrow={t('shipping.eyebrow')} title={t('shipping.title')} intro={t('shipping.intro')} />

        <section className="mx-auto max-w-page px-5 pb-16 md:px-16 md:pb-24" aria-label={t('shipping.title')}>
          <table className="w-full max-w-[900px] border-collapse text-left text-[13px] md:text-[15px]">
            <thead>
              <tr className="border-b border-hair-14 text-[11px] uppercase tracking-e14 text-ash md:text-[12px]">
                <th scope="col" className="py-3 pr-4 font-normal">
                  {t('shipping.rows.country')}
                </th>
                <th scope="col" className="py-3 pr-4 font-normal">
                  {t('shipping.rows.price')}
                </th>
                <th scope="col" className="py-3 font-normal">
                  {t('shipping.rows.time')}
                </th>
              </tr>
            </thead>
            <tbody>
              {COUNTRIES.map((c) => {
                const cost = shop.shipping[c].price;
                return (
                  <tr key={c} className="border-b border-hair-14">
                    <th scope="row" className="display py-5 pr-4 text-[28px] font-extrabold md:text-[40px]">
                      {tx(shop.shipping[c].label, lang)}
                    </th>
                    <td
                      className={`display py-5 pr-4 text-[36px] font-black md:text-[56px] ${cost === 0 ? 'text-pink' : ''}`}
                    >
                      {cost === 0 ? price(0) : `+${price(cost)}`}
                    </td>
                    <td className="py-5 text-sand">{t('shipping.days', { days: shop.deliveryDays[c] })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className="border-t border-hair-12 bg-night-2">
          <div className="mx-auto grid max-w-page grid-cols-1 gap-12 px-5 py-14 md:grid-cols-2 md:gap-20 md:px-16 md:py-24">
            <div className="flex flex-col gap-4 border-l border-hair-18 pl-6">
              <h2 className="display m-0 text-[40px] font-black leading-none md:text-[56px]">
                {t('shipping.payment')}
              </h2>
              <p className="m-0 max-w-[460px] text-[14px] leading-[1.6] text-sand md:text-[15px]">
                {t('shipping.paymentBody')}
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 border-l border-hair-18 pl-6">
              <h2 className="display m-0 text-[40px] font-black leading-none md:text-[56px]">{t('shipping.pickup')}</h2>
              <p className="m-0 max-w-[460px] text-[14px] leading-[1.6] text-sand md:text-[15px]">
                {t('shipping.pickupBody')}
              </p>
              <a
                href={shop.instagram.dm}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost inline-flex h-11 items-center gap-2.5 rounded-[22px] border border-hair-30 px-[18px] text-[12px] uppercase tracking-e12 no-underline"
              >
                <InstagramIcon />@{shop.instagram.handle}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
