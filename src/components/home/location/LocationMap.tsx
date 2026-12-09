"use client";

import { Component, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Logogram } from "@/components/brand/Logo";
import { PillButton } from "@/components/ui/PillButton";
import { MAP_SIZE, MAP_TEXTURE, PLACES, SITE } from "./data";
import { preloadMapScene } from "./preload";
import { Img } from "@/components/ui/Img";

/** Which pin is highlighted: a landmark index, the showroom, or nothing. */
export type ActiveId = number | "site" | null;

type Props = {
  /** Section id (default "Location"). */
  id?: string;
  /** Left-column copy to show instead of kicker/heading/description/cta (the showroom page's visit details). */
  children?: ReactNode;
  kicker?: string;
  heading?: string;
  /** Short paragraph under the heading: where Sajiwa is. */
  description?: string;
  /** Outline pill under the description, e.g. a Google Maps directions link (opens in a new tab). */
  cta?: { href: string; label: string };
  /** Landmark labels, index-matched to PLACES in ./data (defaults to the names there). */
  places?: { name: string }[];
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
 * Whether this browser can create the WebGL2 context three.js needs. It cannot
 * when hardware acceleration is off, the GPU is blocklisted, or Chrome has
 * blocked WebGL for the page after earlier context losses. The probe context
 * is released straight away.
 */
let webgl2: boolean | undefined;
function hasWebGL2() {
  if (webgl2 === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      webgl2 = !!gl;
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
}
const never = () => () => {};

/** Catches anything the 3D map throws, so a failing scene falls back to the flat map instead of taking the page down. */
class MapBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type FlatMapProps = {
  items: { name: string; position: [number, number] }[];
  siteLabel: string;
  active: ActiveId;
  setActive: (id: ActiveId) => void;
};

/** The street texture with CSS pins, framed on the landmark cluster; sized by the nearest inline-size container. */
function FlatMap({ items, siteLabel, active, setActive }: FlatMapProps) {
  return (
    <div
      className="absolute aspect-square"
      style={{
        width: `${CLUSTER.zoom * 100}cqw`,
        left: `calc(50% - ${CLUSTER.fx * CLUSTER.zoom * 100}cqw)`,
        top: `calc(50% - ${CLUSTER.fy * CLUSTER.zoom * 100}cqw)`,
      }}
    >
      {/* PhotoWarmup may switch `loading` to eager before this part hydrates (as in Img) */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static texture, already sized/compressed */}
      <img suppressHydrationWarning src={MAP_TEXTURE} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full" />
      {items.map((p, i) => (
        <div key={i} className="absolute" style={toPercent(p.position)}>
          <PlacePin
            name={p.name}
            // tags open towards the middle of the screen so they never clip
            labelSide={CLUSTER.view(p.position[0]) > 0.55 ? "left" : "right"}
            active={active === i}
            onActive={(on) => setActive(on ? i : null)}
            tap
          />
        </div>
      ))}
      <div className="absolute" style={toPercent(SITE.position)}>
        <SitePin dot label={siteLabel} active={active === "site"} onActive={(on) => setActive(on ? "site" : null)} />
      </div>
    </div>
  );
}

/**
 * "Sekitar Sajiwa" — nearby landmarks around the showroom. Desktop (≥1121px)
 * gets a tilted 3D map of the real streets (react-three-fiber, lazy-loaded
 * when the section nears the viewport); smaller screens get the flat map
 * with CSS pins. The landmark names live on the map itself (always visible in
 * 3D, on tap on the flat map), so the copy on the left stays a short paragraph.
 */
export function LocationMap({ id = "Location", children, kicker, heading, description, cta, places, siteLabel }: Props) {
  const section = useRef<HTMLElement>(null);
  const mapBox = useRef<HTMLDivElement>(null);
  const isDesktop = useMedia(DESKTOP);
  const reducedMotion = useMedia(REDUCED);
  const [active, setActive] = useState<ActiveId>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  /** The 3D map threw while mounting (WebGL lost or blocked since the probe). */
  const [failed, setFailed] = useState(false);
  // probed on desktop only, where the 3D map would be mounted; the server renders neither map
  const webgl = useSyncExternalStore(never, () => !isDesktop || hasWebGL2(), () => true);
  /** Desktop without a usable WebGL: the flat map takes the 3D map's place. */
  const flat = isDesktop && (!webgl || failed);

  const items = useMemo(() => PLACES.map((p, i) => ({ ...p, name: places?.[i]?.name ?? p.name })), [places]);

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
    if (!isDesktop || flat) return;
    const start = () => preloadMapScene().then(() => setNear(true));
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1500);
    return () => clearTimeout(id);
  }, [isDesktop, flat]);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  return (
    <section
      ref={section}
      id={id}
      className="relative isolate flex min-h-screen w-full items-center overflow-hidden bg-white py-28 max-[1120px]:py-20"
    >
      <div className="wrapper relative z-10 min-[1121px]:pointer-events-none">
        <div className="min-[1121px]:pointer-events-auto min-[1121px]:max-w-[34vw]">
          {children}
          {kicker && <p className="kicker text-terracotta">{kicker}</p>}
          {heading && <h2 className="heading-2 mt-6 text-balance text-charcoal max-md:mt-4">{heading}</h2>}
          {description && (
            <p className="paragraph mt-6 max-w-[28rem] leading-[1.7] text-pretty text-ink/65 max-[1120px]:max-w-[34rem] max-md:mt-4">
              {description}
            </p>
          )}
          {cta && (
            <PillButton href={cta.href} tone="dark" external className="mt-9 max-md:mt-7">
              {cta.label}
            </PillButton>
          )}

          {/* < 1121px: flat map with tappable CSS pins, no WebGL; bleeds to the screen edges */}
          <div
            className="relative -mx-12 mt-8 aspect-[4/3] overflow-hidden [container-type:inline-size] max-md:-mx-5 max-md:aspect-[1/1.05] min-[1121px]:hidden"
            style={{ maskImage: MOBILE_MASK, WebkitMaskImage: MOBILE_MASK }}
          >
            <FlatMap items={items} siteLabel={siteLabel} active={active} setActive={setActive} />
          </div>

        </div>

      </div>

      {/* ≥ 1121px: 3D map, mounted only on desktop once the section is near; the flat map where WebGL is unavailable */}
      <div
        ref={mapBox}
        aria-hidden
        className={`absolute top-1/2 right-[-3vw] z-0 aspect-video w-[70vw] -translate-y-1/2 overflow-hidden rounded-[1.25rem] transition-opacity duration-1000 ease-(--ease-sajiwa) [container-type:inline-size] max-[1120px]:hidden ${
          ready || flat ? "opacity-100" : "opacity-0"
        }`}
        style={{ maskImage: FEATHER_MASK, WebkitMaskImage: FEATHER_MASK, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
      >
        {isDesktop && flat && <FlatMap items={items} siteLabel={siteLabel} active={active} setActive={setActive} />}
        {isDesktop && near && !flat && (
          <MapBoundary onError={onFail}>
            <MapScene
              places={items}
              siteLabel={siteLabel}
              active={active}
              onActive={setActive}
              running={inView}
              reducedMotion={reducedMotion}
              onReady={onReady}
              pinLayer={mapBox}
            />
          </MapBoundary>
        )}
      </div>
    </section>
  );
}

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
  tap,
  labelSide = "right",
}: PinProps & { name: string; tap?: boolean; labelSide?: "left" | "right" | "bottom" }) {
  if (tap) return <TapPin name={name} active={active} onActive={onActive} labelSide={labelSide} />;
  return (
    <div className="relative h-0 w-0">
      {image && (
        <div
          className={`pointer-events-none absolute bottom-5 left-0 w-44 origin-bottom -translate-x-1/2 transition-transform duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-100" : "scale-0"
          }`}
        >
          <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-neutral-100 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]">
            <Img src={image} alt={name} sizes="176px" className="absolute inset-0 h-full w-full object-cover" />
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
          className={`grid size-6 place-items-center rounded-full border shadow-[0_2px_8px_-2px_rgb(0_0_0/0.35)] transition-[scale,background-color,border-color,color] duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-130 border-charcoal bg-charcoal text-white" : "border-neutral-400/50 bg-white text-neutral-600"
          }`}
        >
          <PinGlyph className="size-3" />
        </span>
      </button>
      <span
        className={`pointer-events-none absolute whitespace-nowrap ${
          labelSide === "left"
            ? "top-0 right-4.5 -translate-y-1/2"
            : labelSide === "bottom"
              ? "top-4 left-0 -translate-x-1/2"
              : "top-0 left-4.5 -translate-y-1/2"
        } font-body text-[0.6875rem] font-medium tracking-[0.18em] whitespace-nowrap uppercase transition-colors duration-500 [text-shadow:0_0_6px_var(--color-white),0_0_2px_var(--color-white)] ${
          active ? "text-charcoal" : "text-neutral-600"
        }`}
      >
        {name}
      </span>
    </div>
  );
}

/** Showroom pin: black pill with the logogram and name in the brand brown, a stem down to the building. */
export function SitePin({ label, image, active, onActive, dot }: PinProps & { label: string; dot?: boolean }) {
  return (
    <div className="relative h-0 w-0">
      {/* flat map only: marks the building's footprint where the stem lands */}
      {dot && (
        <span aria-hidden className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute -inset-2.5 rounded-full bg-charcoal/20" />
          <span className="relative block size-3 rounded-full border-2 border-white bg-charcoal shadow-[0_2px_8px_rgb(0_0_0/0.35)]" />
        </span>
      )}
      <div className="absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center">
        {image && (
          <div
            className={`pointer-events-none mb-2 w-48 origin-bottom transition-transform duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
              active ? "scale-100" : "scale-0"
            }`}
          >
            <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-neutral-100 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]">
              <Img src={image} alt={label} sizes="192px" className="absolute inset-0 h-full w-full object-cover" />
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
          className={`pointer-events-auto relative flex cursor-pointer items-center gap-2 rounded-full bg-charcoal before:absolute before:-inset-y-2 before:-inset-x-1 py-1.5 pr-3.5 pl-2.5 text-terracotta-light focus-visible:outline-ink shadow-[0_8px_20px_-8px_rgb(0_0_0/0.45)] transition-transform duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-110" : ""
          }`}
        >
          <Logogram className="h-3.5 w-auto" aria-hidden title="" />
          <span className="font-body text-[0.625rem] font-semibold tracking-[0.2em] whitespace-nowrap uppercase">
            {label}
          </span>
        </button>
        <span className="h-5 w-px bg-charcoal/70" />
      </div>
    </div>
  );
}

function PinGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden>
      <path
        d="M6 1.2a3.4 3.4 0 0 0-3.4 3.4C2.6 7.2 6 10.8 6 10.8s3.4-3.6 3.4-6.2A3.4 3.4 0 0 0 6 1.2Zm0 4.7a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Touch-friendly pin for the flat map: a pin disc inside a 44px hit area; the
 * name appears in a white tag only while the pin is active (tapped), so
 * labels never collide on a narrow screen.
 */
function TapPin({
  name,
  active,
  onActive,
  labelSide,
}: PinProps & { name: string; labelSide: "left" | "right" | "bottom" }) {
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
          className={`grid size-7 place-items-center rounded-full border shadow-[0_2px_8px_-2px_rgb(0_0_0/0.35)] transition-[scale,background-color,border-color,color] duration-500 ease-(--ease-sajiwa) motion-reduce:transition-none ${
            active ? "scale-115 border-charcoal bg-charcoal text-white" : "border-neutral-400/50 bg-white text-neutral-600"
          }`}
        >
          <PinGlyph className="size-3.5" />
        </span>
      </button>
      <span
        aria-hidden
        className={`pointer-events-none absolute rounded-full bg-white px-2.5 py-1 font-body text-[0.625rem] font-semibold tracking-[0.14em] whitespace-nowrap text-charcoal uppercase shadow-[0_6px_18px_-8px_rgb(0_0_0/0.45)] transition-[opacity,scale] duration-400 ease-(--ease-sajiwa) motion-reduce:transition-none ${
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
