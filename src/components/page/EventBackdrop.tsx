import manifest from "@/lib/image-manifest.json";

/** Brand terracotta, for a poster the manifest has no colour for. */
const FALLBACK = "#9f5738";

const MANIFEST: Record<string, { c?: string }> = manifest;

function hsl(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 30, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

/** sRGB relative luminance of an HSL colour (h in degrees, s and l in 0–1). */
function luminance(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
}

/*
 * The poster's key colour (scripts/image-variants.mjs), toned down: at most
 * 45% saturation, and each layer's lightness lowered until its luminance is
 * under a cap, so yellow or green posters end up as dark as red or blue ones
 * and cream/80 text keeps AA on the brightest point, grain included
 * (measured over every animation phase).
 */
function palette(poster: string) {
  const { h, s } = hsl(MANIFEST[poster]?.c ?? FALLBACK);
  const sat = Math.min(s, 0.45);
  const c = (dh: number, ds: number, l: number, cap: number, a: number) => {
    const hue = h + dh;
    let light = l / 100;
    while (light > 0.02 && luminance(hue, sat * ds, light) > cap) light -= 0.005;
    return `hsl(${Math.round(hue)} ${Math.round(sat * ds * 100)}% ${(light * 100).toFixed(1)}% / ${a})`;
  };
  return {
    base: c(0, 0.8, 11, 0.012, 1),
    a: c(0, 1, 31, 0.06, 0.8),
    b: c(14, 0.9, 21, 0.03, 0.9),
    c: c(-22, 0.7, 26, 0.045, 0.7),
  };
}

/*
 * Film grain: fractal noise pushed to hard black-and-white specks, tiled at
 * its own pixel size and laid over the colour at a low opacity. Static.
 */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='3' intercept='-1'/%3E%3CfeFuncG type='linear' slope='3' intercept='-1'/%3E%3CfeFuncB type='linear' slope='3' intercept='-1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const CSS = `
.eb-layer { position: absolute; inset: -30%; will-change: transform; }
.eb-a { animation: eb-a 34s ease-in-out infinite alternate; }
.eb-b { animation: eb-b 42s ease-in-out infinite alternate; }
.eb-c { animation: eb-c 50s ease-in-out infinite alternate; }
@keyframes eb-a { from { transform: translate3d(-8%, -4%, 0) rotate(0deg); } to { transform: translate3d(9%, 6%, 0) rotate(28deg); } }
@keyframes eb-b { from { transform: translate3d(7%, 5%, 0) rotate(0deg); } to { transform: translate3d(-10%, -7%, 0) rotate(-24deg); } }
@keyframes eb-c { from { transform: translate3d(0, 8%, 0) scale(1); } to { transform: translate3d(-6%, -6%, 0) scale(1.15); } }
@media (prefers-reduced-motion: reduce) { .eb-layer { animation: none !important; } }
`;

/**
 * The event page's ground, after Luma: a soft gradient in the poster's own
 * (toned-down) colour drifting slowly behind everything, under a fine film
 * grain. Fixed to the screen, so the panels scroll over it. CSS only
 * (transforms on the compositor), no canvas; still under reduced motion.
 */
export function EventBackdrop({ poster }: { poster: string }) {
  const c = palette(poster);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden" style={{ background: c.base }}>
      <style href="event-backdrop" precedence="default">
        {CSS}
      </style>
      <div className="eb-layer eb-a" style={{ background: `radial-gradient(42% 38% at 28% 30%, ${c.a}, transparent 70%)` }} />
      <div className="eb-layer eb-b" style={{ background: `radial-gradient(46% 42% at 72% 62%, ${c.b}, transparent 70%)` }} />
      <div className="eb-layer eb-c" style={{ background: `radial-gradient(38% 34% at 50% 85%, ${c.c}, transparent 70%)` }} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.12),transparent_35%,rgb(0_0_0/0.25))]" />
      <div className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}
