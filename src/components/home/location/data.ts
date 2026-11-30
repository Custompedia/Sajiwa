/*
 * Data for the "Sekitar Sajiwa" location map.
 *
 * The texture (public/home/location/map.{webp,png}) is rendered from an
 * OpenStreetMap Overpass dump: equirectangular metres around the Google Maps
 * "Sajiwa Gallery" pin (lat -7.0392078, lon 110.3297333), a 1 km square
 * centred 90 m E / 30 m N of that pin (the middle of the landmark cluster),
 * mapped onto a 7×7 plane: 1 plane unit ≈ 143 m, +x = east, +y = north.
 *
 * How the site was placed (checked against the user's Google Maps 3D
 * screenshot with a ground homography fitted on the Wisma BCA block and the
 * Jl. Puri Arga Golf junctions):
 * - The Google pin sits on the kerb of the side street that leaves
 *   Jl. Puri Arga Golf northwards, parallel to the main road
 *   (Jl. RM. Hadi Soebono / "Jl. Raya Semarang–Boja" on Google).
 * - The building itself (grey angular roof with the green planter strip in
 *   the imagery, OSM way 1389472421) is just NW of the pin, facing that side
 *   street. Directly across it: SPBU Pertamina 44.502.35 BSB Barat (OSM).
 *   Across the main road from the SPBU: Wisma BCA BSB (OSM courtyard block).
 *   This matches the user's description.
 * - OSM stops that side street after ~70 m; the imagery shows it running on
 *   along the SPBU / Basilia / Virgin block, so the texture extends it.
 */

export const MAP_TEXTURE = "/home/location/map.webp";
/** Edge length of the plane in scene units. */
export const MAP_SIZE = 7;
/** Metres covered by the texture edge. */
export const MAP_SPAN_M = 1000;
/** Texture centre, metres east / north of the Google pin. */
const CENTRE_M: [number, number] = [90, 30];
/** Metres per plane unit. */
export const M_PER_UNIT = MAP_SPAN_M / MAP_SIZE;

/** Metres east / north of the Google pin → plane coordinates. */
const m = (east: number, north: number): [number, number] => [
  +((east - CENTRE_M[0]) / M_PER_UNIT).toFixed(3),
  +((north - CENTRE_M[1]) / M_PER_UNIT).toFixed(3),
];

export type LocationPlace = {
  /** Default label, overridden by the `places[i].name` prop (index-matched). */
  name: string;
  /** Plane coordinates [x (east), y (north)]. */
  position: [number, number];
  /** Optional photo shown in the hover card. No image → no card. */
  image?: string;
  /** True when the position is read off the screenshot rather than OSM. */
  approximate?: boolean;
  /** Which side of the pin the label sits on (default right). */
  labelSide?: "left" | "right" | "bottom";
};

export const SITE = {
  /** Building centre: 12 m W / 30 m N of the Google pin, set back from the side street (model is enlarged). */
  position: m(-12, 30),
  /**
   * Plane rotation of the model's facade axis: the facade runs along the side
   * street (bearing ≈ 26°) and faces ESE, toward the SPBU.
   */
  rotation: (64 * Math.PI) / 180,
  /** Model exaggeration so the 31 m facade stays legible at map scale. */
  exaggeration: 2.2,
  image: "/home/hero/building.webp",
};

/**
 * Landmarks, in the order the list shows them. Pass labels through the
 * component's `places` prop in the same order.
 */
export const PLACES: LocationPlace[] = [
  // OSM node "SPBU PERTAMINA 44.502.35 BSB BARAT" (-7.03892, 110.33019):
  // directly across the side street from the showroom.
  { name: "SPBU Pertamina BSB Barat", position: m(50, 32), labelSide: "bottom" },
  // OSM way 1507805993 "Bank Central Asia" (KCP Kas BSB), courtyard block E of the main road.
  { name: "Wisma BCA BSB", position: m(190, -42) },
  // APPROXIMATE (screenshot): north part of the SPBU block, by the main road.
  { name: "Basilia Point BSB City", position: m(100, 62), approximate: true },
  // APPROXIMATE (screenshot): same block, further north along the main road.
  { name: "Virgin Cake & Bakery BSB", position: m(130, 118), approximate: true },
  // APPROXIMATE (screenshot): east of the main road, north of Wisma BCA (OSM service loop).
  { name: "Suzuki BSB City", position: m(205, 70), approximate: true },
  // APPROXIMATE (screenshot): SW corner across Jl. Puri Arga Golf.
  { name: "Halmahera Music BSB", position: m(-17, -26), approximate: true, labelSide: "left" },
];

/** Scene framing (camera/fog/tilt mirror the reference, "U okolini"). */
export const SCENE = {
  camera: { position: [0, -0.2, 4.5] as [number, number, number], fov: 45 },
  fog: { color: "#f4eee6", near: 4.5, far: 8.5 },
  /**
   * Base group rotation: tilt back, then turn the map so the camera looks
   * NNW (bearing 330°): the showroom is seen from its front-left, ~35° off
   * the facade normal (facade faces 116°). Reading from the viewer:
   * Wisma BCA (nearest) → the main road → SPBU → the side street → SAJIWA,
   * i.e. "petrol station right in front, BCA across the road".
   */
  rotation: [(-Math.PI / 2) * 0.6, 0, (-30 * Math.PI) / 180] as [number, number, number],
  scale: 1.7,
  /** Plane point placed at the centre of the frame. */
  focus: [0.1, 0.05] as [number, number],
  tilt: { x: 0.02, z: 0.03, ease: 0.08 },
};
