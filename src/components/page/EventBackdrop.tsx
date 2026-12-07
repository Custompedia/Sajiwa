/*
 * Black with three soft grey lights: the site is two-tone, so the ground takes
 * no colour from the poster. Each is dim enough that white/80 text keeps AA on
 * its brightest point, grain included.
 */
const LIGHT = { base: "hsl(0 0% 4%)", a: "hsl(0 0% 24% / 0.8)", b: "hsl(0 0% 16% / 0.9)", c: "hsl(0 0% 20% / 0.7)" };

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
 * The event page's ground, after Luma: soft grey lights drifting slowly
 * behind everything, under a fine film grain. Fixed to the screen, so the panels scroll over it. CSS only
 * (transforms on the compositor), no canvas; still under reduced motion.
 */
export function EventBackdrop() {
  const c = LIGHT;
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
