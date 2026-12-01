"use client";

import { useState } from "react";
import { MAP_SIZE, MAP_TEXTURE, PLACES, SITE } from "@/components/home/location/data";
import { PlacePin, SitePin, type ActiveId } from "@/components/home/location/LocationMap";

/*
 * Frame the flat street map on the landmark cluster (plus room for the
 * showroom pill), the framing the home page uses for its flat map. `fit` is
 * the share of the map width the cluster fills: lower where the landmark
 * names are always shown, so they stay inside the map.
 */
const frame = (fit: number, shift = 0) => {
  const PIN = 0.15; // plane units of margin around a pin
  const PILL = 0.6; // half-width of the showroom pill, in plane units
  const xs = PLACES.flatMap((p) => [p.position[0] - PIN, p.position[0] + PIN]).concat(SITE.position[0] - PILL, SITE.position[0] + PILL);
  const ys = PLACES.flatMap((p) => [p.position[1] - PIN, p.position[1] + PIN]).concat(SITE.position[1] + PIN);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(x1 - x0, (y1 - y0) / 0.75) / fit;
  // shift > 0 moves the cluster left, leaving room for names that open to the right
  const cx = (x0 + x1) / 2 + shift * span;
  return {
    zoom: MAP_SIZE / span,
    fx: 0.5 + cx / MAP_SIZE,
    fy: 0.5 - (y0 + y1) / 2 / MAP_SIZE,
    /** Horizontal position of a plane x inside the visible map (0..1). */
    view: (x: number) => 0.5 + (x - cx) / span,
  };
};
const FRAME = frame(0.6, 0.05);
const FRAME_PHONE = frame(0.88);

/** Streets fade out on every side, so the map has no box edge. */
const FEATHER =
  "linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent), linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)";
const FEATHER_PHONE = "linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)";

/*
 * With every name shown at once: Halmahera's name sits under its pin (to its
 * left it runs off the map), and Basilia Point is left out, its name would
 * cross the SPBU pin and the showroom pill.
 */
const LABEL_SIDE: Record<string, "left" | "right" | "bottom"> = { "Halmahera Music BSB": "bottom" };
const NAMED = PLACES.filter((p) => p.name !== "Basilia Point BSB City");

const toPercent = ([x, y]: [number, number]) => ({ left: `${(0.5 + x / MAP_SIZE) * 100}%`, top: `${(0.5 - y / MAP_SIZE) * 100}%` });

/**
 * The flat street map around the showroom (no WebGL). From tablets up every
 * landmark keeps its name next to the pin; on phones the names show on tap so
 * they never collide.
 */
export function ShowroomVisitMap({ siteLabel }: { siteLabel: string }) {
  const [active, setActive] = useState<ActiveId>(null);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden [container-type:inline-size] max-md:-mx-5 max-md:w-auto max-md:aspect-[1/1.05]">
      <div className="absolute inset-0 hidden md:block" style={{ maskImage: FEATHER, WebkitMaskImage: FEATHER, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}>
        <MapPlane active={active} setActive={setActive} siteLabel={siteLabel} />
      </div>
      <div className="absolute inset-0 md:hidden" style={{ maskImage: FEATHER_PHONE, WebkitMaskImage: FEATHER_PHONE }}>
        <MapPlane active={active} setActive={setActive} siteLabel={siteLabel} tap />
      </div>
    </div>
  );
}

function MapPlane({ active, setActive, siteLabel, tap }: { active: ActiveId; setActive: (id: ActiveId) => void; siteLabel: string; tap?: boolean }) {
  const f = tap ? FRAME_PHONE : FRAME;
  return (
    <div
      className="absolute aspect-square"
      style={{
        width: `${f.zoom * 100}cqw`,
        left: `calc(50% - ${f.fx * f.zoom * 100}cqw)`,
        top: `calc(50% - ${f.fy * f.zoom * 100}cqw)`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static texture, already sized/compressed */}
      <img src={MAP_TEXTURE} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full" />
      {(tap ? PLACES : NAMED).map((p, i) => (
        <div key={p.name} className="absolute" style={toPercent(p.position)}>
          <PlacePin
            name={p.name}
            // on phones names open towards the middle of the map (or under the pin) so they never clip
            labelSide={tap && p.labelSide !== "bottom" ? (f.view(p.position[0]) > 0.55 ? "left" : "right") : (LABEL_SIDE[p.name] ?? p.labelSide)}
            active={active === i}
            onActive={(on) => setActive(on ? i : null)}
            tap={tap}
          />
        </div>
      ))}
      <div className="absolute" style={toPercent(SITE.position)}>
        <SitePin dot label={siteLabel} active={active === "site"} onActive={(on) => setActive(on ? "site" : null)} />
      </div>
    </div>
  );
}
