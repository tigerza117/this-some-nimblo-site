import * as THREE from "three";
import { useRef, useCallback, useState, useLayoutEffect } from "react";
import { Canvas, useLoader, useFrame, useThree } from "@react-three/fiber";
import { Center, Text3D, type FontData } from "@react-three/drei";
import { Bloom, EffectComposer, LUT } from "@react-three/postprocessing";
import { LUTCubeLoader, type LookupTexture } from "postprocessing";
import { Beam } from "./components/Beam";
import { Rainbow, type RainbowMesh } from "./components/Rainbow";
import { Prism } from "./components/Prism";
import { Flare } from "./components/Flare";
import { Box } from "./components/Box";
import { type ReflectApi, type ReflectEvent } from "./components/Reflect";
import { calculateRefractionAngle, lerp, lerpV3 } from "./util";

import lutTex from "./lut/F-6800-STD.cube?url";
import inter from "./fonts/Inter_Bold.json";

type PrismSceneProps = {
  /** Element whose pointer events drive the light beam (so HTML overlays don't block it). */
  eventSource: React.RefObject<HTMLElement | null>;
  /** 3D wordmark rendered above the prism. */
  title?: string;
  /** Pause rendering while the hero is scrolled out of view. */
  active?: boolean;
};

export default function PrismScene({ eventSource, title = "Nimblo", active = true }: PrismSceneProps) {
  return (
    <Canvas
      orthographic
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      gl={{ antialias: false }}
      camera={{ position: [0, -0.8, 100], zoom: 70 }}
      eventSource={eventSource as React.RefObject<HTMLElement>}
      eventPrefix="client"
    >
      <color attach="background" args={["black"]} />
      <ResponsiveZoom />
      <Scene title={title} />
      <Effects />
    </Canvas>
  );
}

function Effects() {
  // LUTCubeLoader doesn't type its `loadAsync` result, so useLoader can't infer it.
  const texture = useLoader(LUTCubeLoader, lutTex) as LookupTexture;
  return (
    <EffectComposer>
      <Bloom mipmapBlur levels={9} intensity={1.5} luminanceThreshold={1} luminanceSmoothing={1} />
      <LUT lut={texture} />
    </EffectComposer>
  );
}

/** Keep the composition framed on narrow screens: shrink zoom so ~9 world units always fit horizontally. */
function ResponsiveZoom() {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  useLayoutEffect(() => {
    camera.zoom = Math.min(70, width / 9);
    camera.updateProjectionMatrix();
  }, [camera, width]);
  return null;
}

const IDLE_AFTER = 2.5; // seconds without pointer movement before the beam sweeps on its own

function Scene({ title }: { title: string }) {
  const [isPrismHit, hitPrism] = useState(false);
  const flare = useRef<THREE.Group>(null!);
  const ambient = useRef<THREE.AmbientLight>(null!);
  const spot = useRef<THREE.SpotLight>(null!);
  const boxreflect = useRef<ReflectApi>(null!);
  const rainbow = useRef<RainbowMesh>(null!);

  // Idle "autopilot": when nobody moves the pointer (or on touch devices), sweep the beam source
  const lastPointer = useRef(new THREE.Vector2(Infinity, Infinity));
  const lastMove = useRef(-Infinity);
  const source = useRef(new THREE.Vector3(6, -3, 0));
  const target = new THREE.Vector3();

  const rayOut = useCallback(() => hitPrism(false), []);
  const rayOver = useCallback((e: ReflectEvent) => {
    // Break raycast so the ray stops when it touches the prism
    e.stopPropagation();
    hitPrism(true);
    // Set the intensity really high on first contact
    rainbow.current.material.speed = 1;
    rainbow.current.material.emissiveIntensity = 20;
  }, []);

  const vec = new THREE.Vector3();
  const rayMove = useCallback(({ api, position, direction, normal }: ReflectEvent) => {
    if (!normal) return;
    // Extend the line to the prisms center
    vec.toArray(api.positions, api.number++ * 3);
    // Set flare
    flare.current.position.set(position.x, position.y, -0.5);
    flare.current.rotation.set(0, 0, -Math.atan2(direction.x, direction.y));
    // Calculate refraction angles
    let angleScreenCenter = Math.atan2(-position.y, -position.x);
    const normalAngle = Math.atan2(normal.y, normal.x);
    // The angle between the ray and the normal
    const incidentAngle = angleScreenCenter - normalAngle;
    // Calculate the refraction for the incident angle
    const refractionAngle = calculateRefractionAngle(incidentAngle) * 6;
    // Apply the refraction
    angleScreenCenter += refractionAngle;
    rainbow.current.rotation.z = angleScreenCenter;
    // Set spot light
    lerpV3(spot.current.target.position, [Math.cos(angleScreenCenter), Math.sin(angleScreenCenter), 0], 0.05);
    spot.current.target.updateMatrixWorld();
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { pointer, viewport } = state;
    if (!pointer.equals(lastPointer.current)) {
      if (Number.isFinite(lastPointer.current.x)) lastMove.current = t;
      lastPointer.current.copy(pointer);
    }
    if (t - lastMove.current < IDLE_AFTER) {
      // Tie beam to the pointer
      target.set((pointer.x * viewport.width) / 2, (pointer.y * viewport.height) / 2 + state.camera.position.y, 0);
    } else {
      // Slow sweep from the lower right, so the refracted spectrum washes over the wordmark
      const r = Math.min(viewport.width, viewport.height * 1.4) * 0.42;
      const a = -0.55 + Math.sin(t * 0.35) * 0.45;
      target.set(Math.cos(a) * r, Math.sin(a) * r * 0.8 - 0.5, 0);
    }
    source.current.lerp(target, t - lastMove.current < IDLE_AFTER ? 0.5 : 0.04);
    boxreflect.current.setRay(source.current.toArray() as [number, number, number], [0, 0, 0]);
    // Animate rainbow intensity
    lerp(rainbow.current.material, "emissiveIntensity", isPrismHit ? 2.5 : 0, 0.1);
    spot.current.intensity = rainbow.current.material.emissiveIntensity * Math.PI;
    // Animate ambience
    lerp(ambient.current, "intensity", 0, 0.025);
  });

  return (
    <>
      {/* Lights */}
      <ambientLight ref={ambient} intensity={0} />
      <pointLight position={[10, -10, 0]} intensity={0.05 * Math.PI} decay={0} />
      <pointLight position={[0, 10, 0]} intensity={0.05 * Math.PI} decay={0} />
      <pointLight position={[-10, 0, 0]} intensity={0.05 * Math.PI} decay={0} />
      <spotLight ref={spot} intensity={Math.PI} decay={0} distance={7} angle={1} penumbra={1} position={[0, 0, 1]} />
      {/* Wordmark */}
      <Center top bottom position={[0, 2, 0]}>
        {/* Typeface JSON glyphs don't literally match drei's Glyph type, so cast like gltfjsx does. */}
        <Text3D size={1.1} letterSpacing={-0.06} height={0.05} font={inter as unknown as FontData}>
          {title}
          {/* Faint emissive keeps the name legible; the spectrum lights it up fully */}
          <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.06} />
        </Text3D>
      </Center>
      {/* Prism + blocks + reflect beam */}
      <Beam ref={boxreflect} bounce={10} far={20}>
        <Prism position={[0, -0.5, 0]} onRayOver={rayOver} onRayOut={rayOut} onRayMove={rayMove} />
        <Box position={[3.4, -2.4, 0]} rotation={[0, 0, Math.PI / 3.5]} />
        <Box position={[-3.2, -2.2, 0]} rotation={[0, 0, Math.PI / 4]} />
        <Box position={[-3, 1, 0]} rotation={[0, 0, Math.PI / 4]} />
      </Beam>
      {/* Rainbow and flares */}
      <Rainbow ref={rainbow} startRadius={0} endRadius={0.5} fade={0} />
      <Flare ref={flare} visible={isPrismHit} renderOrder={10} scale={1.25} streak={[12.5, 20, 1]} />
    </>
  );
}
