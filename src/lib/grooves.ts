/**
 * Vinyl grooves painted once into a bitmap, then rotated with CSS.
 * A spinning `repeating-radial-gradient` is re-rastered as it turns; a cached
 * canvas is just a texture on the compositor, which is what keeps the big
 * records smooth.
 */

const cache = new Map<string, HTMLCanvasElement>();

type Variant = 'vinyl' | 'rings';

function strokeRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  radius: number,
  width: number,
  color: string,
) {
  if (radius <= 0.5 || width <= 0) return;
  ctx.beginPath();
  ctx.arc(cx, cx, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function draw(src: HTMLCanvasElement, variant: Variant, dpr: number) {
  const ctx = src.getContext('2d', { alpha: true });
  if (!ctx) return;
  const css = src.width / dpr;
  const cx = css / 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, css, css);

  const outer = variant === 'vinyl' ? cx * 0.96 : cx * 0.955;
  const inner = variant === 'vinyl' ? 0 : cx * 0.33;

  ctx.beginPath();
  ctx.arc(cx, cx, outer, 0, Math.PI * 2);
  if (inner > 0) ctx.arc(cx, cx, inner, 0, Math.PI * 2, true);
  ctx.fillStyle = '#0b0b0a';
  ctx.fill(inner > 0 ? 'evenodd' : 'nonzero');

  // Same 4px pitch as the old repeating-radial-gradient: 2px / 1px / 1px.
  let y = outer;
  while (y > inner + 1) {
    strokeRing(ctx, cx, y - 1, 2, '#161514');
    strokeRing(ctx, cx, y - 2.5, 1, '#0b0b0a');
    strokeRing(ctx, cx, y - 3.5, 1, '#1d1c1a');
    y -= 4;
  }

  if (variant === 'vinyl') {
    strokeRing(ctx, cx, cx * 0.3375, Math.max(2, cx * 0.015), '#090908');
    strokeRing(ctx, cx, cx * 0.98, Math.max(3, cx * 0.04), '#050505');
  }
}

/** Paint `target` from a size-keyed cache. `cssSize` is the disc's layout width in CSS pixels. */
export function paintGrooves(target: HTMLCanvasElement, cssSize: number, variant: Variant) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const px = Math.max(2, Math.round(Math.min(cssSize, 1280) * dpr));
  const key = `${variant}:${px}`;
  let src = cache.get(key);
  if (!src) {
    src = document.createElement('canvas');
    src.width = px;
    src.height = px;
    draw(src, variant, dpr);
    cache.set(key, src);
  }
  if (target.width !== px || target.height !== px) {
    target.width = px;
    target.height = px;
  }
  const ctx = target.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, px, px);
  ctx.drawImage(src, 0, 0);
}
