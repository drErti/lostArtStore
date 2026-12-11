import type { CSSProperties, Ref } from 'react';

/**
 * Tonearm from the hero mockup (viewBox 0 0 100 100). `angle` rotates the arm
 * around the pivot (92, 9). 0° = the mockup position (needle near the run-out);
 * −16° = where the needle drops (outer grooves, still in frame at 1440px); −44° parks it.
 */
export const ARM_ANGLE = { rest: -44, leadIn: -16, runOut: 3, mockup: 0 } as const;

interface Props {
  angle?: number;
  /** 0 = lowered onto the record (no shadow), 1 = raised */
  lift?: number;
  armRef?: Ref<SVGGElement>;
  shadowRef?: Ref<SVGGElement>;
  className?: string;
  style?: CSSProperties;
}

const pivotStyle: CSSProperties = { transformBox: 'view-box', transformOrigin: '92px 9px' };

export function Tonearm({ angle = 0, lift = 0, armRef, shadowRef, className, style }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', ...style }}
    >
      <rect x="88.5" y="-1" width="7" height="5" rx="1" fill="#3a3631" />
      <circle cx="92" cy="9" r="6.2" fill="#24211d" stroke="#4d4840" strokeWidth=".5" />
      <circle cx="92" cy="9" r="2.6" fill="#CFC8BA" />
      <g ref={armRef} style={{ ...pivotStyle, transform: `rotate(${angle}deg)` }}>
        {/* shadow on the platter: visible while the arm is raised */}
        <g
          ref={shadowRef}
          style={{ opacity: 0.4 * lift, transform: `translate(${1.8 * lift}px, ${2.6 * lift}px)` }}
          fill="none"
          stroke="#000"
        >
          <path d="M92 9 L90.5 38 Q90 44 85 48 L70.5 58.5" strokeWidth="1.4" strokeLinecap="round" />
          <rect
            x="66"
            y="56"
            width="7.5"
            height="5"
            rx=".8"
            transform="rotate(-36 69.75 58.5)"
            fill="#000"
            stroke="none"
          />
        </g>
        <path
          d="M92 9 L90.5 38 Q90 44 85 48 L70.5 58.5"
          fill="none"
          stroke="#CFC8BA"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <rect x="66" y="56" width="7.5" height="5" rx=".8" transform="rotate(-36 69.75 58.5)" fill="#E9E3D6" />
      </g>
    </svg>
  );
}
