const fs = require("fs");
const path = require("path");

const dir = path.join(process.cwd(), "components", "cosmos");

const files = {
  "CloudLayer.tsx": `"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Semi-transparent, slowly-scrolling cloud shell. */
export default function CloudLayer() {
  const ref = useRef(null);
  const geo = useMemo(() => new THREE.SphereGeometry(1.005, 96, 96), []);
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(
      "https://cdn.jsdelivr.net/gh/virtualizaSUPerTiny/supertiny@main/planets/earth_clouds_1k.png"
    );
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, []);

  useFrame(({ clock }) => {
    const y = (clock.elapsedTime * 0.002) % 1;
    tex.offset.set(y, 0);
    if (ref.current) ref.current.rotation.y = y * Math.PI * 2;
  });

  return (
    <mesh ref={ref} geometry={geo} renderOrder={10}>
      <meshStandardMaterial map={tex} transparent opacity={0.55} depthWrite={false} />
    </mesh>
  );
}
`,

  "StarField.tsx": `"use client";
import { useMemo } from "react";
import { Points, PointMaterial } from "@react-three/drei";

/** Spherical star shell with a gentle twinkle. */
export default function StarField({ count = 1500 }) {
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 16;
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      a[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      a[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      a[i * 3 + 2] = r * Math.cos(phi);
    }
    return a;
  }, [count]);

  return (
    <Points limit={count} positions={positions}>
      <PointMaterial size={0.03} sizeAttenuation color="#ffffff" transparent opacity={0.9} />
    </Points>
  );
}
`,

  "EarthBackground.tsx": `"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import EarthSphere from "./EarthSphere";
import CloudLayer from "./CloudLayer";
import Atmosphere from "./Atmosphere";
import StarField from "./StarField";

export default function EarthBackground() {
  const reduced = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 2.8], fov: 40 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
        className="absolute inset-0 h-full w-full"
      >
        <color attach="background" args={["#050914"]} />
        <fog attach="fog" args={["#050914", 4, 22]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 3, 5]} intensity={1.6} />
        <Suspense fallback={null}>
          <StarField />
          <EarthSphere reduced={reduced} />
          <CloudLayer />
          <Atmosphere reduced={reduced} />
        </Suspense>
        {reduced ? null : (
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.06} enableDamping dampingDelta={0.02} />
        )}
        <ParallaxCamera baseZ={2.8} />
      </Canvas>
    </div>
  );
}

function useReducedMotion() {
  const [v, setV] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setV(m.matches);
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);
  return v;
}

/** Gently nudges the camera as the user scrolls for parallax depth. */
function ParallaxCamera({ baseZ = 2.8 }) {
  const { camera } = useThree();
  const start = useRef(0);
  useEffect(() => {
    start.current = window.scrollY || 0;
  }, []);
  useFrame(() => {
    const delta = ((window.scrollY || 0) - start.current) * 0.0006;
    const target = baseZ - delta;
    camera.position.z += (target - camera.position.z) * 0.03;
  });
  return null;
}
`
};

fs.mkdirSync(dir, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(dir, name), content, "utf8");
  console.log("WROTE", name);
}
