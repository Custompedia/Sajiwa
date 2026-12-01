"use client";

import { Suspense, use, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, invalidate, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { setConsoleFunction } from "three";
import { MAP_SIZE, M_PER_UNIT, SCENE, SITE } from "./data";
import { BUILDING_HEIGHT_M, SajiwaBuilding } from "./SajiwaBuilding";
import { PlacePin, SitePin, type ActiveId } from "./LocationMap";
import { preloadMapBitmap } from "./preload";

/*
 * r3f 9.8 (latest) still creates a THREE.Clock for its store, which three
 * r183+ reports as deprecated on every canvas mount. Nothing in this app can
 * act on it, so only that notice is dropped; every other three.js message is
 * printed as three would. Remove once r3f moves to THREE.Timer.
 */
setConsoleFunction((type, message, ...params) => {
  if (message.startsWith("THREE.Clock:")) return;
  const trace = params[0] as { isStackTrace?: boolean; getError?: (m: string) => Error } | undefined;
  if (trace?.isStackTrace && trace.getError) console[type](trace.getError(message));
  else console[type](message, ...params);
});

type ScenePlace = {
  name: string;
  position: [number, number];
  image?: string;
  labelSide?: "left" | "right" | "bottom";
};

type Props = {
  places: ScenePlace[];
  siteLabel: string;
  active: ActiveId;
  onActive: (id: ActiveId) => void;
  /** Section is on screen: only then do pointer moves request frames. */
  running: boolean;
  reducedMotion: boolean;
  /** Called after the first frame has been drawn (fade the canvas in then). */
  onReady?: () => void;
  /**
   * Element the HTML pins are appended to: the map box around the canvas.
   * Without it each pin first attaches next to the canvas, then moves to r3f's
   * event target once that connects, inside the same commit; moving remounts
   * the pin's React root mid-render ("synchronously unmount a root" and, on a
   * fresh mount, a removeChild crash).
   */
  pinLayer: RefObject<HTMLElement | null>;
};

/** Metres → plane units for the showroom model (with exaggeration). */
const MODEL_SCALE = SITE.exaggeration / M_PER_UNIT;

/**
 * The r3f scene: a tilted plane carrying the OSM street texture, the
 * procedural showroom and HTML pins. Loaded with next/dynamic (ssr: false).
 *
 * Performance: frames are rendered on demand only (first frame, pointer
 * tilt while it settles, resizes); nothing renders while the page scrolls.
 * Texture is decoded off-thread (preload.ts) and uploaded + shaders compiled
 * up front (<Warmup>) while the canvas is still invisible.
 */
export default function MapScene({ places, siteLabel, active, onActive, running, reducedMotion, onReady, pinLayer }: Props) {
  const portal = pinLayer as RefObject<HTMLElement>;
  const tilt = running && !reducedMotion;
  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop="demand"
      // Do not re-measure on page scroll: by default r3f re-reads the canvas
      // rect 50 ms after every scroll stop and redraws (plus every HTML pin),
      // even with the map far off screen. Pointer maths only needs the size.
      resize={{ scroll: false }}
      camera={{ position: SCENE.camera.position, fov: SCENE.camera.fov, near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMove={tilt ? () => invalidate() : undefined}
      onPointerLeave={tilt ? () => invalidate() : undefined}
    >
      <fog attach="fog" args={[SCENE.fog.color, SCENE.fog.near, SCENE.fog.far]} />
      <hemisphereLight args={["#fffaf2", "#cbbfae", 1.5]} />
      <Suspense fallback={null}>
        <MapRig reducedMotion={reducedMotion}>
          <MapPlane onReady={onReady} />
          <SajiwaBuilding position={SITE.position} rotation={SITE.rotation} scale={MODEL_SCALE} />
          <Html
            position={[SITE.position[0], SITE.position[1], (BUILDING_HEIGHT_M + 3) * MODEL_SCALE]}
            center
            portal={portal}
            zIndexRange={[30, 20]}
            wrapperClass="pointer-events-none"
          >
            <SitePin
              label={siteLabel}
              image={SITE.image}
              active={active === "site"}
              onActive={(on) => onActive(on ? "site" : null)}
            />
          </Html>
          {places.map((p, i) => (
            <Html
              key={i}
              position={[p.position[0], p.position[1], 0.005]}
              center
              portal={portal}
              zIndexRange={[19, 0]}
              wrapperClass="pointer-events-none"
            >
              <PlacePin
                name={p.name}
                image={p.image}
                labelSide={p.labelSide}
                active={active === i}
                onActive={(on) => onActive(on ? i : null)}
              />
            </Html>
          ))}
        </MapRig>
      </Suspense>
    </Canvas>
  );
}

/** Group holding everything; eases its tilt toward the pointer (frames only while easing). */
function MapRig({ children, reducedMotion }: { children: React.ReactNode; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const [bx, by, bz] = SCENE.rotation;

  useFrame((state, delta) => {
    const g = group.current;
    if (!g || reducedMotion) return;
    const k = 1 - Math.pow(1 - SCENE.tilt.ease, Math.min(delta, 0.1) * 60);
    const dx = bx + SCENE.tilt.x * state.pointer.y - g.rotation.x;
    const dz = bz + SCENE.tilt.z * state.pointer.x - g.rotation.z;
    g.rotation.x += dx * k;
    g.rotation.z += dz * k;
    // keep requesting frames until the tilt has settled
    if (Math.abs(dx) > 1e-4 || Math.abs(dz) > 1e-4) state.invalidate();
  });

  return (
    <group ref={group} rotation={[bx, by, bz]} scale={SCENE.scale}>
      <group position={[-SCENE.focus[0], -SCENE.focus[1], 0]}>{children}</group>
    </group>
  );
}

/** Plain textured plane (no custom shader): street map with fog. */
function MapPlane({ onReady }: { onReady?: () => void }) {
  const bitmap = use(preloadMapBitmap());
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const t = new THREE.Texture(bitmap);
    t.flipY = false; // already flipped while decoding
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    return t;
  }, [bitmap, gl]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <>
      <mesh>
        <planeGeometry args={[MAP_SIZE, MAP_SIZE]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <Warmup texture={texture} onReady={onReady} />
    </>
  );
}

/**
 * Upload the texture and compile every shader as soon as the scene exists
 * (still invisible), draw one frame, then report ready so the canvas fades
 * in with real content: no blank → pop, no compile hitch on first view.
 */
function Warmup({ texture, onReady }: { texture: THREE.Texture; onReady?: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    gl.initTexture(texture);
    gl.compile(scene, camera);
    invalidate();
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => onReady?.());
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [gl, scene, camera, texture, onReady]);

  return null;
}
