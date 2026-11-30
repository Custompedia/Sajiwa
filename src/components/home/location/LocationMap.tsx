"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Logogram } from "@/components/brand/Logo";
import { PillButton } from "@/components/ui/PillButton";
import { MAP_SIZE, MAP_TEXTURE, PLACES, SITE } from "./data";
import { preloadMapScene } from "./preload";

/** Which pin is highlighted: a landmark index, the showroom, or nothing. */
export type ActiveId = number | "site" | null;

type Props = {
  kicker: string;
  heading?: string;
  /** Short paragraph under the heading: where Sajiwa is. */
  description?: string;
  /** Outline pill under the description, e.g. a Google Maps directions link (opens in a new tab). */
  cta?: { href: string; label: string };
  /** Landmark labels, index-matched to PLACES in ./data. */
  places: { name: string }[];
  siteLabel: string;
};

const MapScene = dynamic(() => import("./MapScene"), { ssr: false, loading: () => null });

const DESKTOP = "(min-width: 1121px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Feathered edge for the 3D map: a gaussian-blurred rounded rect inset
 * ~70px, so streets dissolve into the page instead of ending at a box.
 */
const FEATHER_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="none"><defs><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="42"/></filter></defs><rect x="105" y="105" width="1390" height="690" rx="60" fill="#fff" filter="url(#f)"/></svg>`,
)}")`;

/*
 * Flat map framing (< 1121px): zoom so the landmark cluster (plus room for the
 * showroom pill and the pin discs) fills ~92% of the map width, centred on it.
 * The map bleeds to the screen edges and only fades out at the top and bottom.
 */
const CLUSTER = (() => {
  const PIN = 0.15; // plane units of margin around a numbered pin
  const PILL = 0.6; // half-width of the "Sajiwa Gallery" pill, in plane units
  const xs = PLACES.flatMap((p) => [p.position[0] - PIN, p.position[0] + PIN]).concat(SITE.position[0] - PILL, SITE.position[0] + PILL);
  const ys = PLACES.flatMap((p) => [p.position[1] - PIN, p.position[1] + PIN]).concat(SITE.position[1] + PIN);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(x1 - x0, (y1 - y0) / 0.75) / 0.92;
  const cx = (x0 + x1) / 2;
  return {
    zoom: MAP_SIZE / span,
    // cluster centre as a fraction of the texture (0..1, y down)
    fx: 0.5 + cx / MAP_SIZE,
    fy: 0.5 - (y0 + y1) / 2 / MAP_SIZE,
    /** Horizontal position of a plane x inside the visible map (0..1). */
    view: (x: number) => 0.5 + (x - cx) / span,
  };
})();
const MOBILE_MASK = "linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)";

/**
 * "Sekitar Sajiwa" — nearby landmarks around the showroom. Desktop (≥1121px)
 * gets a tilted 3D map of the real streets (react-three-fiber, lazy-loaded
 * when the section nears the viewport); smaller screens get the flat map
 * with CSS pins. List items and pins highlight each other both ways.
 */
export function LocationMap({ kicker, heading, description, cta, places, siteLabel }: Props) {
  const section = useRef<HTMLElement>(null);
  const isDesktop = useMedia(DESKTOP);
  const reducedMotion = useMedia(REDUCED);
  const [active, setActiveState] = useState<ActiveId>(null);
  /** Last list row the marker bar sat on, so it fades out in place. */
  const [barRow, setBarRow] = useState(0);
  const setActive = useCallback((id: ActiveId) => {
    setActiveState(id);
    if (typeof id === "number") setBarRow(id);
  }, []);
  const list = useRef<HTMLUListElement>(null);
  const [rows, setRows] = useState<{ top: number; height: number }[]>([]);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);

  const items = PLACES.map((p, i) => ({ ...p, name: places[i]?.name ?? p.name }));

  /*
   * Get the 3D map ready long before it is seen, off the scroll path:
   * - on the first idle period after load (desktop only), fetch + decode the
   *   texture off-thread, load the scene chunk and mount the (still invisible)
   *   canvas, which uploads the texture and compiles shaders right away;
   * - as a fallback, do the same once the section is within 2 viewports.
   * `inView` only gates pointer-driven frames; the canvas renders on demand.
   */
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true);
    }, { rootMargin: "200% 0px" });
    const seen = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    seen.observe(el);
    return () => {
      io.disconnect();
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    const start = () => preloadMapScene().then(() => setNear(true));
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1500);
    return () => clearTimeout(id);
  }, [isDesktop]);

  // Measure list rows for the marker bar (re-measured on resize / font load).
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const ro = new ResizeObserver(() =>
      setRows([...ul.children].map((li) => ({ top: (li as HTMLElement).offsetTop, height: (li as HTMLElement).offsetHeight }))),
    );
    ro.observe(ul);
    return () => ro.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const bar = rows[barRow];

  return (
    <section
      ref={section}
      id="Location"
      className="relative isolate flex min-h-screen w-full items-center overflow-hidden bg-cream py-28 max-[1120px]:py-20"
    >
      <div className="wrapper relative z-10 min-[1121px]:pointer-events-none">
        <div className="min-[1121px]:pointer-events-auto min-[1121px]:max-w-[34vw]">
          <p className="kicker text-taupe-dark">{kicker}</p>
          {heading && <h2 className="heading-3 mt-5 text-charcoal">{heading}</h2>}
          {description && (
            <p className="paragraph mt-4 max-w-[30rem] text-taupe-dark max-[1120px]:max-w-none">{description}</p>
          )}
          {cta && (
            <PillButton href={cta.href} tone="dark" external className="mt-7">
              {cta.label}
            </PillButton>
          )}

          {/* < 1121px: flat map with numbered CSS pins, no WebGL; bleeds to the screen edges */}
          <div
            className="relative -mx-12 mt-6 aspect-[4/3] overflow-hidden [container-type:inline-size] max-md:-mx-5 max-md:aspect-[1/1.05] min-[1121px]:hidden"
            style={{ maskImage: MOBILE_MASK, WebkitMaskImage: MOBILE_MASK }}
          >
            <div
              className="absolute aspect-square"
              style={{
                width: `${CLUSTER.zoom * 100}cqw`,
                left: `calc(50% - ${CLUSTER.fx * CLUSTER.zoom * 100}cqw)`,
                top: `calc(50% - ${CLUSTER.fy * CLUSTER.zoom * 100}cqw)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static texture, already sized/compressed */}
              <img src={MAP_TEXTURE} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full" />
              {items.map((p, i) => (
                <div key={i} className="absolute" style={toPercent(p.position)}>
                  <PlacePin
                    name={p.name}
                    // tags open towards the middle of the screen so they never clip
                    labelSide={CLUSTER.view(p.position[0]) > 0.55 ? "left" : "right"}
                    active={active === i}
                    onActive={(on) => setActive(on ? i : null)}
                    number={i + 1}
                  />
                </div>
              ))}
              <div className="absolute" style={toPercent(SITE.position)}>
                <SitePin dot label={siteLabel} active={active === "site"} onActive={(on) => setActive(on ? "site" : null)} />
              </div>
            </div>
          </div>

          <div className="relative mt-10 max-[1120px]:mt-6">
            {/*
              Marker bar (reference "U okolini" list): follows the active row.
              Sajiwa take: a terracotta stroke leaning like the logogram's
              lines, with a short tick at its head.
            */}
            <span
              aria-hidden
              className="pointer-events-none absolute top-0 -left-4 w-0.5 transition-[transform,height,opacity] duration-450 ease-(--ease-sajiwa) motion-reduce:transition-none max-md:-left-3"
              style={{
                height: bar?.height ?? 0,
                transform: `translateY(${bar?.top ?? 0}px) skewX(-14deg)`,
                opacity: typeof active === "number" && bar ? 1 : 0,
              }}
            >
              <span className="absolute inset-0 bg-terracotta" />
              <span className="absolute top-0 left-0 h-0.5 w-2 origin-left -rotate-[28deg] bg-terracotta" />
            </span>

            <ul ref={list} onMouseLeave={() => setActive(null)}>
              {items.map((p, i) => {
                const on = active === i;
                const roll = `block py-1 transition-transform duration-450 ease-(--ease-sajiwa) motion-reduce:transition-none`;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onBlur={() => setActive(null)}
                      onClick={() => setActive(on ? null : i)}
                      aria-pressed={on}
                      className="relative flex w-full items-baseline gap-4 text-left font-heading text-[clamp(1.5rem,1.95vw,2.4rem)] leading-[1.12] tracking-[-0.01em] whitespace-nowrap max-[1120px]:min-h-12 max-[1120px]:items-center max-[1120px]:text-[clamp(1.375rem,6.4vw,2.25rem)] max-md:gap-3"
                    >
                      <span
                        aria-hidden
                        className={`font-body text-[0.6875rem] font-semibold tracking-[0.16em] tabular-nums transition-colors duration-450 min-[1121px]:hidden ${on ? "text-terracotta" : "text-taupe"}`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {/* the name rolls: the taupe copy slides up, a charcoal italic copy rises in */}
                      <span className="relative block overflow-hidden">
                        <span className={`${roll} text-taupe ${on ? "-translate-y-full" : ""}`}>{p.name}</span>
                        <span
                          aria-hidden
                          className={`${roll} absolute inset-x-0 top-0 text-charcoal italic ${on ? "translate-y-0" : "translate-y-full"}`}
                        >
                          {p.name}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="mt-10 h-px w-full bg-taupe/40" />
        </div>

      </div>

      {/* ≥ 1121px: 3D map, mounted only on desktop once the section is near */}
      <div
        aria-hidden
        className={`absolute top-1/2 right-[-3vw] z-0 aspect-video w-[70vw] -translate-y-1/2 overflow-hidden rounded-[1.25rem] transition-opacity duration-1000 ease-(--ease-sajiwa) max-[1120px]:hidden ${
          ready ? "opacity-100" : "opacity-0"
        }`}
        style={{ maskImage: FEATHER_MASK, WebkitMaskImage: FEATHER_MASK, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
      >
        {isDesktop && near && (
          <MapScene
            places={items}
            siteLabel={siteLabel}
            active={active}
            onActive={setActive}
            running={inView}
            reducedMotion={reducedMotion}
            onReady={onReady}
          />
        )}
      </div>
    </section>
  );
}

export default LocationMap;

/** Plane coords → % inside the (square) flat map. */
function toPercent([x, y]: [number, number]) {
  return { left: `${(0.5 + x / MAP_SIZE) * 100}%`, top: `${(0.5 - y / MAP_SIZE) * 100}%` };
}

type PinProps = {
  active: boolean;
  onActive: (on: boolean) => void;
  image?: string;
};

/**
 * Landmark pin. Renders as a zero-size anchor at the map point: round pin
 * centred on it, label to the right, optional photo card popping up above.
 */
export function PlacePin({
  name,
  image,
  active,
  onActive,
  compact,
  number,
  labelSide = "right",
}: PinProps & { name: string; compact?: boolean; number?: number; labelSide?: "left" | "right" | "bottom" }) {
  if (number !== undefined) return <NumberPin name={name} number={number} active={active} onActive={onActive} labelSide={labelSide} />;
  return (
    <div className="relative h-0 w-0">
      {image && (
        <div
          className={`pointer-events-none absolute bottom-5 left-0 w-44 origin-bottom -translate-x-1/2 transition-transform duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-100" : "scale-0"
          }`}
        >
          <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-cream-dark shadow-[0_10px_30px_-12px_rgb(44_44_44/0.45)]">
            <Image src={image} alt={name} fill sizes="176px" className="object-cover" />
          </div>
        </div>
      )}
      <button
        type="button"
        aria-label={name}
        tabIndex={-1}
        onMouseEnter={() => onActive(true)}
        onMouseLeave={() => onActive(false)}
        onClick={() => onActive(!active)}
        className="pointer-events-auto absolute top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center"
      >
        <span
          className={`grid size-6 place-items-center rounded-full border shadow-[0_2px_8px_-2px_rgb(44_44_44/0.35)] transition-[scale,background-color,border-color,color] duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-130 border-charcoal bg-charcoal text-cream" : "border-taupe/50 bg-cream text-taupe-dark"
          }`}
        >
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
            <path
              d="M6 1.2a3.4 3.4 0 0 0-3.4 3.4C2.6 7.2 6 10.8 6 10.8s3.4-3.6 3.4-6.2A3.4 3.4 0 0 0 6 1.2Zm0 4.7a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"
              fill="currentColor"
            />
          </svg>
        </span>
      </button>
      <span
        className={`pointer-events-none absolute whitespace-nowrap ${
          labelSide === "left"
            ? "top-0 right-4.5 -translate-y-1/2"
            : labelSide === "bottom"
              ? "top-4 left-0 -translate-x-1/2"
              : "top-0 left-4.5 -translate-y-1/2"
        } font-body font-medium whitespace-nowrap uppercase transition-colors duration-500 [text-shadow:0_0_6px_#f4eee6,0_0_2px_#f4eee6] ${
          compact ? "text-[0.5625rem] tracking-[0.14em]" : "text-[0.6875rem] tracking-[0.18em]"
        } ${active ? "text-charcoal" : "text-taupe-dark"}`}
      >
        {name}
      </span>
    </div>
  );
}

/** Showroom pin: terracotta pill with the logogram, a stem down to the building. */
export function SitePin({ label, image, active, onActive, dot }: PinProps & { label: string; dot?: boolean }) {
  return (
    <div className="relative h-0 w-0">
      {/* flat map only: marks the building's footprint where the stem lands */}
      {dot && (
        <span aria-hidden className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute -inset-2.5 rounded-full bg-terracotta/20" />
          <span className="relative block size-3 rounded-full border-2 border-cream bg-terracotta shadow-[0_2px_8px_rgb(159_87_56/0.6)]" />
        </span>
      )}
      <div className="absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center">
        {image && (
          <div
            className={`pointer-events-none mb-2 w-48 origin-bottom transition-transform duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
              active ? "scale-100" : "scale-0"
            }`}
          >
            <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-cream-dark shadow-[0_10px_30px_-12px_rgb(44_44_44/0.45)]">
              <Image src={image} alt={label} fill sizes="192px" className="object-cover" />
            </div>
          </div>
        )}
        <button
          type="button"
          aria-label={label}
          tabIndex={-1}
          onMouseEnter={() => onActive(true)}
          onMouseLeave={() => onActive(false)}
          onClick={() => onActive(!active)}
          className={`pointer-events-auto relative flex cursor-pointer items-center gap-2 rounded-full bg-terracotta before:absolute before:-inset-y-2 before:-inset-x-1 py-1.5 pr-3.5 pl-2.5 text-cream shadow-[0_8px_20px_-8px_rgb(159_87_56/0.7)] transition-transform duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-110" : ""
          }`}
        >
          <Logogram className="h-3.5 w-auto" aria-hidden title="" />
          <span className="font-body text-[0.625rem] font-semibold tracking-[0.2em] whitespace-nowrap uppercase">
            {label}
          </span>
        </button>
        <span className="h-5 w-px bg-terracotta/70" />
      </div>
    </div>
  );
}

/**
 * Touch-friendly pin for the flat map: a numbered disc (matching the list
 * numbers) inside a 44px hit area; the name appears in a cream tag only
 * while the pin or its list row is active, so labels never collide.
 */
function NumberPin({
  name,
  number,
  active,
  onActive,
  labelSide,
}: PinProps & { name: string; number: number; labelSide: "left" | "right" | "bottom" }) {
  return (
    <div className={`relative h-0 w-0 ${active ? "z-2" : "z-1"}`}>
      <button
        type="button"
        aria-label={name}
        aria-pressed={active}
        onClick={() => onActive(!active)}
        className="absolute top-0 left-0 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center"
      >
        <span
          className={`grid size-7 place-items-center rounded-full border font-body text-[0.6875rem] font-semibold tabular-nums shadow-[0_2px_8px_-2px_rgb(44_44_44/0.35)] transition-[scale,background-color,border-color,color] duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-115 border-charcoal bg-charcoal text-cream" : "border-taupe/50 bg-cream text-taupe-dark"
          }`}
        >
          {number}
        </span>
      </button>
      <span
        aria-hidden
        className={`pointer-events-none absolute rounded-full bg-cream px-2.5 py-1 font-body text-[0.625rem] font-semibold tracking-[0.14em] whitespace-nowrap text-charcoal uppercase shadow-[0_6px_18px_-8px_rgb(44_44_44/0.45)] transition-[opacity,scale] duration-400 ease-(--ease-sajiwa) motion-reduce:transition-none ${
          labelSide === "left"
            ? "top-0 right-5 origin-right -translate-y-1/2"
            : labelSide === "bottom"
              ? "top-5 left-0 origin-top -translate-x-1/2"
              : "top-0 left-5 origin-left -translate-y-1/2"
        } ${active ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
      >
        {name}
      </span>
    </div>
  );
}
