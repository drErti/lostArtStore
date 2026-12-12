import { motion, useReducedMotion } from 'framer-motion';

/** Shared page header for the help pages: eyebrow, big title, intro. */
export function PageHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  const reduced = useReducedMotion();
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] top-[-30%] aspect-square w-[56%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgb(var(--pink-rgb) / .14), rgb(var(--pink-rgb) / 0) 62%)' }}
      />
      <div className="relative mx-auto flex max-w-page flex-col gap-4 px-5 pb-10 pt-12 md:gap-6 md:px-16 md:pb-16 md:pt-24">
        <p className="eyebrow">{eyebrow}</p>
        <motion.h1
          className="display m-0 text-[60px] font-black leading-[1.12] md:text-[clamp(72px,9vw,132px)]"
          initial={reduced ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {title}
        </motion.h1>
        <p className="m-0 max-w-[640px] text-[14px] leading-[1.6] text-sand [text-wrap:pretty] md:text-[16px]">
          {intro}
        </p>
      </div>
    </section>
  );
}
