"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import EarthSphere from "./EarthSphere";
import CloudLayer from "./CloudLayer";
import Atmosphere from "./Atmosphere";
import StarField from "./StarField";

/** Minimal auto-rotate rig — replaces drei OrbitControls (whose barrel
 *  pulls Stats.js -> three/examples/js/libs, removed in three >= r150,
 *  breaking Next production builds). */
function AutoRotate({ speed = 0.06 }: { speed?: number }) {
  const { camera, gl } = useThree();
  const controls = useRef<OrbitControlsImpl | null>(null);
  useEffect(() => {
    const c = new OrbitControlsImpl(camera, gl.domElement);
    c.enableZoom = false;
    c.enablePan = false;
    c.autoRotate = true;
    c.autoRotateSpeed = speed;
    c.enableDamping = true;
    c.dampingFactor = 0.05;
    controls.current = c;
    return () => c.dispose();
  }, [camera, gl, speed]);
  useFrame(() => controls.current?.update());
  return null;
}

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
          <AutoRotate speed={0.06} />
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
interface ParallaxCameraProps {
  baseZ?: number;
}
function ParallaxCamera({ baseZ = 2.8 }: ParallaxCameraProps) {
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
