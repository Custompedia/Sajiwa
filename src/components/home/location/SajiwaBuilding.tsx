"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/*
 * Low-poly SAJIWA showroom, built from the front elevation
 * (public/home/hero-poster.jpg) and the site photos (hero/building.webp,
 * values/exterior*.webp). Units are metres in a local frame:
 *   x → along the street facade (viewer's right when facing the entrance)
 *   y → depth into the lot (front of the marble plinth at y = 0)
 *   z → up
 * Facade ≈ 31 m wide, 14 m tall. Everything is boxes/extrusions with small
 * canvas-drawn textures (stone panels, louvres, gold-veined marble, timber),
 * merged per material: ~600 triangles, 16 draw calls, no model files.
 */

type V3 = [number, number, number];

/** Box from x0..x1, y0..y1, z0..z, with the top sloping along x (zl at x0 → zr at x1). */
function slab(x0: number, x1: number, y0: number, y1: number, z0: number, zl: number, zr = zl) {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) < 0 ? x0 : x1;
    const y = p.getY(i) < 0 ? y0 : y1;
    const z = p.getZ(i) < 0 ? z0 : p.getX(i) < 0 ? zl : zr;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return planarUV(g, 1);
}

/** World-scale planar UVs (u along the face, v up), so textures keep their size on every volume. */
function planarUV(g: THREE.BufferGeometry, metresPerTile: number) {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i));
    const ny = Math.abs(n.getY(i));
    const nz = Math.abs(n.getZ(i));
    let u: number;
    let v: number;
    if (nz > nx && nz > ny) [u, v] = [p.getX(i), p.getY(i)];
    else if (nx > ny) [u, v] = [p.getY(i), p.getZ(i)];
    else [u, v] = [p.getX(i), p.getZ(i)];
    uv[i * 2] = u / metresPerTile;
    uv[i * 2 + 1] = v / metresPerTile;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Flattened low-poly blob for planting. */
function blob(at: V3, r: number, squash = 0.75) {
  const g = new THREE.IcosahedronGeometry(r, 0); // already non-indexed, like the slabs
  g.scale(1, 1, squash);
  g.rotateZ(at[0] * 1.7 + at[1]);
  g.translate(...at);
  g.computeVertexNormals();
  return planarUV(g, 1);
}

function trunk(at: V3, h: number) {
  const g = new THREE.CylinderGeometry(0.12, 0.2, h, 5).toNonIndexed();
  g.rotateX(Math.PI / 2);
  g.translate(at[0], at[1], at[2] + h / 2);
  g.computeVertexNormals();
  return planarUV(g, 1);
}

function merge(parts: THREE.BufferGeometry[]) {
  const g = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return g ?? new THREE.BufferGeometry();
}

/* ---------- canvas textures ---------- */

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Seeded PRNG so the textures look the same on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Grey stone cladding: vertical-grain panels of mixed tone, thin seams. 1 tile = 6 m. */
const stoneTexture = () =>
  canvasTexture(256, 256, (c) => {
    const r = rng(7);
    c.fillStyle = "#b2a99e";
    c.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) {
      for (let y = 0; y < 256; ) {
        const h = 48 + Math.floor(r() * 4) * 24;
        const l = 63 + r() * 9;
        c.fillStyle = `hsl(32 7% ${l}%)`;
        c.fillRect(x, y, 32, h);
        // vertical grain
        c.globalAlpha = 0.12;
        for (let k = 0; k < 7; k++) {
          c.fillStyle = r() > 0.5 ? "#7d746a" : "#d6cec4";
          c.fillRect(x + r() * 32, y, 1, h);
        }
        c.globalAlpha = 1;
        c.fillStyle = "rgba(90,82,74,0.45)";
        c.fillRect(x, y + h - 1, 32, 1);
        y += h;
      }
      c.fillStyle = "rgba(90,82,74,0.5)";
      c.fillRect(x + 31, 0, 1, 256);
    }
  });

/** Dark timber louvres: vertical slats with a lit edge. 1 tile = 2 m (8 slats). */
const louvreTexture = () =>
  canvasTexture(64, 16, (c) => {
    c.fillStyle = "#2f2520";
    c.fillRect(0, 0, 64, 16);
    for (let x = 0; x < 64; x += 8) {
      c.fillStyle = "#5c4636";
      c.fillRect(x + 1, 0, 4, 16);
      c.fillStyle = "#7a604c";
      c.fillRect(x + 1, 0, 1, 16);
    }
  });

/** Black marble with gold veining (the plinth). 1 tile = 5 m. */
const marbleTexture = () =>
  canvasTexture(256, 256, (c) => {
    const r = rng(11);
    c.fillStyle = "#2a2826";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = `rgba(${60 + r() * 30},${58 + r() * 25},${54 + r() * 20},0.35)`;
      c.beginPath();
      c.arc(r() * 256, r() * 256, 10 + r() * 40, 0, Math.PI * 2);
      c.fill();
    }
    c.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      let x = r() * 256;
      let y = r() * 256;
      c.strokeStyle = `rgba(201,150,${60 + r() * 30},${0.55 + r() * 0.4})`;
      c.lineWidth = 0.6 + r() * 1.6;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (r() - 0.3) * 26;
        y += (r() - 0.5) * 22;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  });

/** Dark horizontal timber boards (planter fascia). 1 tile = 2 m. */
const timberTexture = () =>
  canvasTexture(64, 64, (c) => {
    c.fillStyle = "#4a3b31";
    c.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      c.fillStyle = "#3a2e26";
      c.fillRect(0, y, 64, 1);
      c.fillStyle = "#57463a";
      c.fillRect(0, y + 1, 64, 1);
    }
  });

/** Warm wooden fence: framed panels with vertical slats. 1 tile = 3 m. */
const fenceTexture = () =>
  canvasTexture(96, 96, (c) => {
    c.fillStyle = "#7d563d";
    c.fillRect(0, 0, 96, 96);
    for (let x = 0; x < 96; x += 4) {
      c.fillStyle = x % 8 ? "#8f6446" : "#704b34";
      c.fillRect(x, 0, 2, 96);
    }
    c.fillStyle = "#5c3d2a";
    c.fillRect(0, 0, 3, 96);
    c.fillRect(0, 0, 96, 3);
    c.fillRect(0, 93, 96, 3);
  });

/** Gold "SAJIWA" letters for the fascia sign. */
const signTexture = () =>
  canvasTexture(
    512,
    128,
    (c) => {
      c.clearRect(0, 0, 512, 128);
      c.fillStyle = "#d2ab62";
      c.font = '500 92px "Times New Roman", Georgia, serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.letterSpacing = "10px";
      c.fillText("SAJIWA", 256, 70);
    },
    false,
  );

/* ---------- model ---------- */

function buildModel() {
  const tex = {
    stone: stoneTexture(),
    louvre: louvreTexture(),
    marble: marbleTexture(),
    timber: timberTexture(),
    fence: fenceTexture(),
    sign: signTexture(),
  };
  const scaleUV = (g: THREE.BufferGeometry, tile: number) => planarUV(g, tile);

  // Stone-clad volumes (elevation read off hero-poster.jpg, 38 px ≈ 1 m)
  const stone = merge([
    // V1: long lower volume, roof falls to the right
    scaleUV(slab(-15.5, 4.6, 2.4, 15, 4.1, 10.6, 9.2), 6),
    // V2: upper volume, roof rises steeply to the right and oversails the glass strip
    scaleUV(slab(-14.3, 10.8, 3.2, 14, 8.6, 11.3, 14.3), 6),
    // V3: right box, oversailing the plinth to the fascia line
    scaleUV(slab(4.5, 15.6, -0.5, 14, 4.1, 9.1, 9.4), 6),
    // V4: set-back rooftop box behind V2
    scaleUV(slab(-8.3, 0.5, 6, 12, 11, 14.1), 6),
  ]);
  const stoneDark = merge([
    // shadowed underside / reveal strips that separate the volumes
    scaleUV(slab(-15.4, 4.5, 2.6, 14.8, 3.95, 4.1), 6),
    scaleUV(slab(4.6, 15.5, -0.4, 13.8, 3.95, 4.1), 6),
  ]);
  const louvre = merge([
    // lower louvre band in V1
    scaleUV(slab(-7.4, 4.4, 2.34, 2.7, 5.3, 8.4), 2),
    // upper louvre band in V2
    scaleUV(slab(-7.8, 3.2, 3.14, 3.5, 9.6, 11.6, 11.95), 2),
  ]);
  const frame = merge([
    slab(-7.55, 4.5, 2.37, 2.7, 5.15, 8.55),
    slab(-7.95, 3.35, 3.17, 3.5, 9.45, 11.75, 12.1),
  ]);
  const glass = merge([
    // glazed slot between V3 and the oversailing V2
    slab(3.9, 10.6, 2.6, 12, 9.1, 9.75),
  ]);
  const marble = merge([
    // gold-veined black marble plinth (right two-thirds)
    scaleUV(slab(-2.8, 15.7, 0.6, 18, 0, 2.95), 5),
  ]);
  const plinthDark = merge([
    // recessed entrance bay on the left, darker slate
    scaleUV(slab(-13.2, -2.8, 1.4, 18, 0, 2.95), 5),
    // entrance door slot in the marble wall
    slab(10.4, 11.2, 0.5, 1, 0, 2.6),
  ]);
  const timber = merge([
    // long dark planter fascia carrying the sign
    scaleUV(slab(-17.9, 15.7, -0.4, 3, 2.85, 4.15), 2),
  ]);
  const fence = merge([scaleUV(slab(-20, -13.3, -0.55, -0.35, 0, 2.9), 3)]);
  const paving = merge([
    // lot forecourt and sidewalk
    slab(-21, 21, -6, 20, 0, 0.12),
  ]);
  const lawn = merge([slab(-20.5, -2.5, -5.6, -0.6, 0.12, 0.22), slab(-2, 4.2, -5, -0.8, 0.12, 0.22)]);

  const r = rng(3);
  const planting: THREE.BufferGeometry[] = [];
  const plantingLight: THREE.BufferGeometry[] = [];
  // greenery spilling from the planter ledge
  for (let i = 0; i < 8; i++) {
    const x = -15 + i * 2.5 + r() * 0.8;
    (i % 2 ? planting : plantingLight).push(blob([x, 0.9 + r() * 0.9, 4.35 + r() * 0.3], 1.0 + r() * 0.45));
  }
  // ground planting in front of the left bay
  for (let i = 0; i < 5; i++) {
    const x = -12.5 + i * 2.4 + r() * 0.6;
    (i % 2 ? plantingLight : planting).push(blob([x, -2.6 - r() * 2, 0.55], 0.9 + r() * 0.5, 0.65));
  }
  // two frangipani trees
  const trunks = merge([trunk([-11, -3.2, 0.2], 3.6), trunk([-1.6, -3.6, 0.2], 3.4)]);
  plantingLight.push(blob([-11.4, -3.3, 4.1], 1.6, 0.55), blob([-10.2, -2.8, 4.6], 1.2, 0.55));
  planting.push(blob([-1.9, -3.7, 3.9], 1.5, 0.55), blob([-0.8, -3.2, 4.4], 1.1, 0.55));

  const sign = new THREE.PlaneGeometry(6, 1.5);
  sign.rotateX(Math.PI / 2);
  sign.translate(10.2, -0.44, 3.5);

  const mat = (o: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.85, metalness: 0, ...o });

  // Baked contact shadow (light from front-left, above): a soft dark polygon
  // on the forecourt instead of a real-time shadow map.
  const shadowShape = new THREE.Shape(
    [[15.6, -0.5], [21, 6.5], [21, 20], [-10, 20], [-15.5, 14], [-15.5, 2.4]].map(([x, y]) => new THREE.Vector2(x, y)),
  );
  const shadow = new THREE.ShapeGeometry(shadowShape);
  shadow.translate(0, 0, 0.14);

  const meshes: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [
    {
      geo: shadow,
      mat: new THREE.MeshBasicMaterial({ color: "#5b5148", transparent: true, opacity: 0.22, depthWrite: false }),
    },
    { geo: stone, mat: mat({ map: tex.stone, color: "#ffffff" }) },
    { geo: stoneDark, mat: mat({ color: "#6f675e" }) },
    { geo: frame, mat: mat({ color: "#262220" }) },
    { geo: louvre, mat: mat({ map: tex.louvre, roughness: 0.7 }) },
    { geo: glass, mat: mat({ color: "#323a3d", roughness: 0.15, metalness: 0.5 }) },
    { geo: marble, mat: mat({ map: tex.marble, roughness: 0.35 }) },
    { geo: plinthDark, mat: mat({ color: "#24221f", roughness: 0.6 }) },
    { geo: timber, mat: mat({ map: tex.timber, roughness: 0.7 }) },
    { geo: fence, mat: mat({ map: tex.fence }) },
    { geo: paving, mat: mat({ color: "#d9d1c6", roughness: 1 }) },
    { geo: lawn, mat: mat({ color: "#a9b08f", roughness: 1 }) },
    { geo: merge(planting), mat: mat({ color: "#6c7f54" }) },
    { geo: merge(plantingLight), mat: mat({ color: "#8a9a6a" }) },
    { geo: trunks, mat: mat({ color: "#8d7c6c" }) },
    {
      geo: sign,
      mat: new THREE.MeshBasicMaterial({ map: tex.sign, transparent: true, depthWrite: false, toneMapped: false }),
    },
  ];
  return { meshes, textures: Object.values(tex) };
}

/** Facade width/height used by the scene to size the pin above the roof. */
export const BUILDING_HEIGHT_M = 14.3;

type Props = {
  /** Plane position of the building centre. */
  position: [number, number];
  /** Rotation in the plane (radians, CCW from east) of the facade's x axis. */
  rotation: number;
  /** Plane units per metre (already includes any exaggeration). */
  scale: number;
};

/**
 * The showroom on the map: model + lot, lit by one soft directional light.
 * Static (no per-frame work) so the on-demand canvas stays idle.
 */
export function SajiwaBuilding({ position, rotation, scale }: Props) {
  const model = useMemo(() => buildModel(), []);
  const target = useMemo(() => new THREE.Object3D(), []);

  useEffect(
    () => () => {
      model.meshes.forEach((m) => {
        m.geo.dispose();
        m.mat.dispose();
      });
      model.textures.forEach((t) => t.dispose());
    },
    [model],
  );

  return (
    <group position={[position[0], position[1], 0]} rotation={[0, 0, rotation]} scale={scale}>
      {/* centre the building body (not the whole lot) on the site point */}
      <group position={[-1, -8, 0]}>
        <primitive object={target} position={[0, 8, 0]} />
        <directionalLight position={[-30, -45, 60]} target={target} intensity={2.4} />
        {model.meshes.map((m, i) => (
          <mesh key={i} geometry={m.geo} material={m.mat} />
        ))}
      </group>
    </group>
  );
}
