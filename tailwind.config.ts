import type { Config } from 'tailwindcss';

/**
 * Design tokens extracted from design-reference/*.html.
 * Mobile-first: un-prefixed classes follow home-mobile.html (390px),
 * `md:` (≥ 641px) follows the 1440px desktop boards, `lg:` (≥ 901px) is the
 * mockup's 900px nav breakpoint.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      xs: '400px',
      sm: '520px',
      md: '641px',
      lg: '901px',
      xl: '1200px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        night: { DEFAULT: '#0D0C0A', 2: '#11100D' },
        slot: '#1E1B17',
        cream: '#F2EDE3',
        sand: '#B9B2A4',
        stone: '#A39C8E',
        ash: '#8F887B',
        pink: 'rgb(var(--pink-rgb) / <alpha-value>)',
        green: '#3BB34E',
        forest: '#2B5630',
        amber: '#F2A33A',
        hair: {
          12: 'rgba(242,237,227,.12)',
          14: 'rgba(242,237,227,.14)',
          18: 'rgba(242,237,227,.18)',
          20: 'rgba(242,237,227,.2)',
          25: 'rgba(242,237,227,.25)',
          30: 'rgba(242,237,227,.3)',
        },
        vinyl: {
          1: '#161514',
          2: '#0b0b0a',
          3: '#1d1c1a',
          4: '#171615',
          5: '#090908',
          6: '#050505',
        },
        arm: { DEFAULT: '#CFC8BA', head: '#E9E3D6', base: '#24211d', ring: '#4d4840', mount: '#3a3631' },
      },
      fontFamily: {
        display: ["'Big Shoulders'", "'Arial Narrow'", 'Impact', 'sans-serif'],
        mono: ["'Space Mono'", 'ui-monospace', "'Courier New'", 'monospace'],
        hand: ["'Mansalva'", "'Marker Felt'", 'cursive'],
      },
      maxWidth: { page: '1440px' },
      boxShadow: {
        sleeve: '0 24px 60px rgba(0,0,0,.6)',
        'sleeve-sm': '0 16px 36px rgba(0,0,0,.6)',
        deep: '0 40px 100px rgba(0,0,0,.7)',
        deeper: '0 40px 100px rgba(0,0,0,.75)',
        pinkglow: '0 10px 30px rgb(var(--pink-rgb) / .35)',
      },
      transitionTimingFunction: { crate: 'cubic-bezier(.2,.8,.2,1)' },
      letterSpacing: {
        e06: '.06em',
        e08: '.08em',
        e10: '.1em',
        e12: '.12em',
        e14: '.14em',
        e16: '.16em',
        e20: '.2em',
        e24: '.24em',
      },
    },
  },
  plugins: [],
} satisfies Config;
