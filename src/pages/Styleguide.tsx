import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useProduct } from '../lib/catalog';
import { useSeo } from '../lib/seo';
import { needleDrop, crackle, tick } from '../lib/sound';
import { useUI } from '../store/ui';
import { CrateCard } from '../components/CrateCard';
import { SoldStamp } from '../components/SoldStamp';
import { FlipCounter } from '../components/FlipCounter';
import { TapeCounter } from '../components/TapeCounter';
import {
  ArrowIcon,
  BagIcon,
  BellIcon,
  CloseIcon,
  InstagramIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
} from '../components/Icons';
import { Book, Cassette, DiscCD, DiscLP, FilmCase, Grooves, LogoRecord, Sheen, TickDot } from '../components/discs/Discs';
import { Tonearm, ARM_ANGLE } from '../components/discs/Tonearm';
import { SettingsControls } from '../components/layout/Overlays';
import { Marquee } from './home/Marquee';
import { Footer } from '../components/layout/Footer';
import { PageHead } from '../components/PageHead';

/** Design tokens from tailwind.config.ts / design-reference. */
const COLORS: { name: string; value: string; use: string; dark?: boolean }[] = [
  { name: 'night', value: '#0D0C0A', use: 'Page background', dark: true },
  { name: 'night-2', value: '#11100D', use: 'Alternate sections', dark: true },
  { name: 'slot', value: '#1E1B17', use: 'Image slots, placeholders', dark: true },
  { name: 'cream', value: '#F2EDE3', use: 'Text, light buttons' },
  { name: 'sand', value: '#B9B2A4', use: 'Body copy' },
  { name: 'stone', value: '#A39C8E', use: 'Secondary text' },
  { name: 'ash', value: '#8F887B', use: 'Meta, captions (5.6:1 on night)' },
  { name: 'pink', value: 'var(--pink)', use: 'Accent (prop: #E0468A · #3BB34E · #F2A33A)' },
  { name: 'green', value: '#3BB34E', use: 'In-stock dot' },
  { name: 'forest', value: '#2B5630', use: 'LP label' },
  { name: 'amber', value: '#F2A33A', use: 'Alt accent' },
];

const HAIRS = ['.12', '.14', '.18', '.2', '.25', '.3'];

function Block({ id, title, children, note }: { id: string; title: string; children: ReactNode; note?: string }) {
  return (
    <section id={id} className="border-t border-hair-12" aria-labelledby={`${id}-title`}>
      <div className="mx-auto flex max-w-page flex-col gap-8 px-5 py-14 md:px-16 md:py-20">
        <div className="flex flex-col gap-2">
          <h2 id={`${id}-title`} className="display m-0 text-[40px] font-black leading-none md:text-[56px]">
            {title}
          </h2>
          {note && <p className="m-0 max-w-[640px] text-[13px] leading-[1.6] text-stone">{note}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

function Demo({ no, name, children, how }: { no: number; name: string; how: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border border-hair-14 bg-night-2 p-5 md:p-6">
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] text-ash">{String(no).padStart(2, '0')}</span>
        <h3 className="display m-0 text-[26px] font-extrabold leading-none">{name}</h3>
      </div>
      <p className="m-0 text-[12px] leading-[1.6] text-stone">{how}</p>
      <div className="mt-auto flex min-h-[120px] flex-wrap items-center gap-4">{children}</div>
    </div>
  );
}

export default function Styleguide() {
  useSeo({
    title: 'Styleguide - Lost Art Store',
    description: 'Design tokens, components and motion.',
    path: '/styleguide',
    noindex: true,
  });
  const inStock = useProduct('the-streets-a-grand-dont-come-for-free');
  const sold = useProduct('mission-impossible-collection');
  const [stampKey, setStampKey] = useState(0);
  const [tapeKey, setTapeKey] = useState(0);
  const [count, setCount] = useState(7);
  const flyRef = useRef<HTMLButtonElement>(null);

  const fly = () => {
    const r = flyRef.current?.getBoundingClientRect();
    if (!r) return;
    useUI
      .getState()
      .launch({ from: { x: r.left + r.width / 2, y: r.top + r.height / 2, size: 64 }, label: '#2B5630', kind: 'lp' });
  };

  const btn =
    'btn-ghost h-11 cursor-pointer rounded-[22px] border border-hair-30 bg-transparent px-4 text-[12px] uppercase tracking-e12 text-cream';

  return (
    <>
      <main id="main">
        <PageHead
          eyebrow="Lost Art Store · internal"
          title="Styleguide"
          intro="Every token, component and motion used on the site, in one place. Values come from design-reference/*.html and live in tailwind.config.ts and src/styles/index.css."
        />
        <div className="mx-auto max-w-page px-5 pb-10 md:px-16">
          <SettingsControls />
        </div>

        <Block
          id="colors"
          title="Colour"
          note="Accent is a CSS variable (--pink) so the three accent options swap everywhere at once."
        >
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 lg:grid-cols-6">
            {COLORS.map((c) => (
              <li key={c.name} className="flex flex-col gap-2">
                <span className="block aspect-[4/3] w-full border border-hair-14" style={{ background: c.value }} />
                <span className="text-[13px] text-cream">{c.name}</span>
                <span className="text-[11px] uppercase tracking-e10 text-ash">
                  {c.value.startsWith('var') ? 'var(--pink)' : c.value}
                </span>
                <span className="text-[11px] leading-[1.5] text-stone">{c.use}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-6">
            {HAIRS.map((h) => (
              <div key={h} className="flex w-[120px] flex-col gap-2 text-[11px] text-ash">
                <span className="block h-px w-full" style={{ background: `rgba(242,237,227,${h})` }} />
                hairline {h}
              </div>
            ))}
          </div>
        </Block>

        <Block
          id="type"
          title="Type"
          note="Big Shoulders (700/800/900) for display, Space Mono (400/700) for text, Mansalva for handwritten notes. Self-hosted with @fontsource."
        >
          <div className="flex flex-col gap-6">
            <p className="display m-0 text-[clamp(64px,10vw,148px)] font-black leading-[1.12]">
              Lost <span className="outline-word">Art</span> <span className="text-pink">Play.</span>
            </p>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <p className="display m-0 text-[32px] font-bold">Big Shoulders 700</p>
              <p className="display m-0 text-[32px] font-extrabold">Big Shoulders 800</p>
              <p className="display m-0 text-[32px] font-black">Big Shoulders 900</p>
              <p className="m-0 text-[15px] leading-[1.6] text-sand">
                Space Mono 400 - body copy, 14–16px, line-height 1.6.
              </p>
              <p className="m-0 text-[12px] font-bold uppercase tracking-e14">Space Mono 700 - buttons</p>
              <p className="m-0 -rotate-3 font-hand text-[34px] text-pink">still in the shrink wrap!</p>
            </div>
            <p className="eyebrow">Eyebrow - 13px · .2em · pink</p>
          </div>
        </Block>

        <Block
          id="discs"
          title="Discs & media"
          note="Pure CSS/SVG, decorative (aria-hidden). They stop spinning when Spin is off or reduced motion is on."
        >
          <div className="grid grid-cols-2 items-end gap-8 sm:grid-cols-3 lg:grid-cols-6">
            <Figure label="<Vinyl> + label">
              <LogoRecord className="aspect-square w-full" />
            </Figure>
            <Figure label="<DiscLP lbl>">
              <div className="spinner relative aspect-square w-full">
                <DiscLP lbl="var(--pink)" className="absolute inset-0" />
              </div>
            </Figure>
            <Figure label="<DiscLP #2B5630>">
              <div className="spinner relative aspect-square w-full">
                <DiscLP className="absolute inset-0" />
              </div>
            </Figure>
            <Figure label="<DiscCD>">
              <div className="spinner relative aspect-square w-full">
                <DiscCD className="absolute inset-0" />
              </div>
            </Figure>
            <Figure label="big disc .grooves + <Sheen>">
              <div className="relative aspect-square w-full">
                <div className="spinner-14 absolute inset-0">
                  <Grooves />
                </div>
                <Sheen />
              </div>
            </Figure>
            <Figure label="<TickDot>">
              <div className="flex h-full items-center">
                <TickDot />
              </div>
            </Figure>
            <Figure label="<Cassette>">
              <Cassette className="w-full" />
            </Figure>
            <Figure label="<FilmCase>">
              <FilmCase className="mx-auto w-[60%]" />
            </Figure>
            <Figure label="<Book>">
              <Book className="mx-auto w-[64%]" />
            </Figure>
          </div>
        </Block>

        <Block
          id="tonearm"
          title="Tonearm"
          note="One SVG, rotated around its pivot (92, 9). The hero moves it from rest → lead-in on load, then lead-in → run-out with scroll."
        >
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            {(['rest', 'leadIn', 'runOut'] as const).map((k) => (
              <Figure key={k} label={`${k} · ${ARM_ANGLE[k]}°`}>
                <div className="relative mx-auto aspect-square w-[78%]">
                  <LogoRecord className="absolute inset-0" />
                  <Tonearm angle={ARM_ANGLE[k]} lift={k === 'rest' ? 1 : 0} />
                </div>
              </Figure>
            ))}
          </div>
        </Block>

        <Block id="buttons" title="Buttons & icons">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="btn-pink display inline-flex cursor-pointer items-center gap-3 rounded-[40px] border-0 px-8 py-[18px] text-[22px] font-black tracking-e06"
            >
              Dig the crates <ArrowIcon size={20} strokeWidth={2.4} />
            </button>
            <button
              type="button"
              className="btn-pink h-11 cursor-pointer rounded-[22px] border-0 px-[18px] text-[12px] font-bold uppercase tracking-e12"
            >
              Add to cart
            </button>
            <button type="button" className={btn}>
              Notify me
            </button>
            <a
              href="#buttons"
              className="btn-ghost inline-flex h-[52px] items-center gap-2.5 rounded-[26px] border border-hair-30 px-6 text-[12px] uppercase tracking-e14 no-underline"
            >
              <InstagramIcon /> Ask on Instagram
            </a>
            <span className="inline-flex h-11 items-center gap-2.5 rounded-[22px] bg-cream px-[18px] text-[12px] font-bold uppercase tracking-e12 text-night">
              <BagIcon /> Cart (2)
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {[SearchIcon, MenuIcon, CloseIcon, BellIcon, PlusIcon, InstagramIcon].map((I, i) => (
              <span key={i} className="icon-btn">
                <I />
              </span>
            ))}
          </div>
        </Block>

        <Block
          id="cards"
          title="Crate cards"
          note="Hover: the disc slides 12% out and turns 120°, the sleeve tilts up to 6°. On touch screens the disc peeks once when the card scrolls in."
        >
          <div className="grid max-w-[720px] grid-cols-2 gap-x-4 gap-y-8 md:gap-x-10">
            {inStock && <CrateCard product={inStock} />}
            {sold && <CrateCard product={sold} />}
          </div>
        </Block>

        <Block
          id="motion"
          title="Motion"
          note="Physical media only. Transform / opacity / clip-path, 60fps. Every item has a reduced-motion fallback; the Spin setting stops all rotation."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Demo
              no={1}
              name="Intro / needle drop"
              how="Record drops onto the platter, spins up, the arm swings in and lowers. Once per session."
            >
              <button
                type="button"
                className={btn}
                onClick={() => {
                  sessionStorage.removeItem('las-intro-seen');
                  window.location.assign('/');
                }}
              >
                Replay on home
              </button>
            </Demo>
            <Demo
              no={2}
              name="Hero scroll scene"
              how="Scroll = song progress (one passive scroll listener). The arm moves inward, the record parallaxes, the sheen follows the mouse."
            >
              <Link to="/" className={`${btn} inline-flex items-center no-underline`}>
                Open home
              </Link>
            </Demo>
            <Demo no={3} name="Crate hover" how="See the cards above. CDs also shift their rainbow while turning.">
              <span className="text-[12px] text-ash">↑ hover a card</span>
            </Demo>
            <Demo no={4} name="Sold! stamp" how="Lands like a rubber stamp the first time it scrolls into view.">
              <div className="relative h-[110px] w-[180px] bg-slot">
                <SoldStamp key={stampKey} />
              </div>
              <button type="button" className={btn} onClick={() => setStampKey((k) => k + 1)}>
                Stamp again
              </button>
            </Demo>
            <Demo
              no={5}
              name="Flying disc → cart"
              how="Add to cart launches a disc in an arc to the cart; it lands with a tick and the cart icon spins."
            >
              <button
                ref={flyRef}
                type="button"
                className="btn-pink h-11 cursor-pointer rounded-[22px] border-0 px-[18px] text-[12px] font-bold uppercase tracking-e12"
                onClick={fly}
              >
                Launch a disc
              </button>
            </Demo>
            <Demo no={6} name="Flip counter" how="The cart count flips like a mechanical counter.">
              <FlipCounter value={count} className="display text-[56px] font-black" />
              <button type="button" className={btn} onClick={() => setCount((c) => Math.max(0, c - 1))}>
                −1
              </button>
              <button type="button" className={btn} onClick={() => setCount((c) => c + 1)}>
                +1
              </button>
            </Demo>
            <Demo no={7} name="Tape counter" how="Stats roll like a tape-deck counter when they come into view.">
              <TapeCounter
                key={tapeKey}
                value="9,450"
                className="display text-[56px] font-black leading-[.85] text-pink"
              />
              <button type="button" className={btn} onClick={() => setTapeKey((k) => k + 1)}>
                Roll again
              </button>
            </Demo>
            <Demo
              no={8}
              name="Page transition"
              how="A black record closes over the page, then opens from its spindle hole (≤ 600ms)."
            >
              <Link to="/shipping" className={`${btn} inline-flex items-center no-underline`}>
                Go to /shipping
              </Link>
            </Demo>
            <Demo
              no={9}
              name="Scroll progress"
              how="Bottom-right record: the pink ring fills with scroll, a mini arm tracks it. Click to go back to the top."
            >
              <span className="text-[12px] text-ash">↘ bottom-right corner</span>
            </Demo>
            <Demo
              no={10}
              name="Cursor"
              how="A small spinning record. Shows PLAY over links and DIG over cards. Hidden on touch and with reduced motion."
            >
              <a href="#motion" className="text-[12px] uppercase tracking-e12">
                Hover me (PLAY)
              </a>
              <span
                data-cursor="dig"
                className="inline-flex h-16 w-28 items-center justify-center border border-hair-25 text-[12px] uppercase tracking-e12 text-stone"
              >
                DIG zone
              </span>
            </Demo>
            <Demo
              no={11}
              name="Sound (off by default)"
              how="Needle drop, crackle on the record, tick when a disc lands. Generated with WebAudio - no files to download."
            >
              <button type="button" className={btn} onClick={() => needleDrop()}>
                Needle
              </button>
              <button type="button" className={btn} onClick={() => crackle(1)}>
                Crackle
              </button>
              <button type="button" className={btn} onClick={() => tick()}>
                Tick
              </button>
              <span className="w-full text-[11px] text-ash">Turn sound on in the header first.</span>
            </Demo>
            <Demo
              no={12}
              name="Formats rows"
              how="Rows are pulled out of the crate as you scroll; on hover their media slides out and spins."
            >
              <Link to="/#crates" className={`${btn} inline-flex items-center no-underline`}>
                See on home
              </Link>
            </Demo>
          </div>
        </Block>

        <section aria-label="Marquee" className="border-t border-hair-12 py-10">
          <p className="eyebrow mx-auto mb-6 max-w-page px-5 md:px-16">
            13 - Marquee (speeds up with scroll, reverses on scroll up)
          </p>
          <Marquee />
        </section>
        <p className="eyebrow mx-auto max-w-page px-5 pb-6 md:px-16">
          14 - Footer: hover the title to fill it; the record spins faster while in view ↓
        </p>
      </main>
      <Footer />
    </>
  );
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="m-0 flex flex-col gap-3">
      <div className="flex aspect-square items-center justify-center">{children}</div>
      <figcaption className="text-[11px] uppercase tracking-e10 text-ash">{label}</figcaption>
    </figure>
  );
}
