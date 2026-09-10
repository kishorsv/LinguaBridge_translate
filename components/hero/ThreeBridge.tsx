"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sphere, Ring, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Sparkles, Palette, Zap, Gauge } from "lucide-react";

// Color Palette Presets
export type FlowColorTheme = "aurora" | "cyber" | "quantum" | "solar";

interface ThemeColors {
  name: string;
  colors: string[];
  emissive1: string;
  emissive2: string;
  particleColors: THREE.Color[];
}

const THEMES: Record<FlowColorTheme, ThemeColors> = {
  aurora: {
    name: "Aurora Spectrum",
    colors: ["#00F0FF", "#8B5CF6", "#EC4899", "#10B981", "#F59E0B"],
    emissive1: "#00F0FF",
    emissive2: "#EC4899",
    particleColors: [
      new THREE.Color("#00F0FF"),
      new THREE.Color("#8B5CF6"),
      new THREE.Color("#EC4899"),
      new THREE.Color("#10B981"),
      new THREE.Color("#F59E0B"),
      new THREE.Color("#3B82F6"),
    ],
  },
  cyber: {
    name: "Cyber Neon",
    colors: ["#00F0FF", "#3B82F6", "#06B6D4", "#A855F7"],
    emissive1: "#00F0FF",
    emissive2: "#3B82F6",
    particleColors: [
      new THREE.Color("#00F0FF"),
      new THREE.Color("#00D8F6"),
      new THREE.Color("#3B82F6"),
      new THREE.Color("#60A5FA"),
    ],
  },
  quantum: {
    name: "Quantum Violet",
    colors: ["#8B5CF6", "#A855F7", "#C084FC", "#4F46E5"],
    emissive1: "#8B5CF6",
    emissive2: "#C084FC",
    particleColors: [
      new THREE.Color("#8B5CF6"),
      new THREE.Color("#A855F7"),
      new THREE.Color("#C084FC"),
      new THREE.Color("#6366F1"),
    ],
  },
  solar: {
    name: "Solar Flare",
    colors: ["#F59E0B", "#EF4444", "#F43F5E", "#FB923C"],
    emissive1: "#F59E0B",
    emissive2: "#EF4444",
    particleColors: [
      new THREE.Color("#F59E0B"),
      new THREE.Color("#EF4444"),
      new THREE.Color("#F43F5E"),
      new THREE.Color("#FBBF24"),
    ],
  },
};

// 1. MULTI-COLORED FLOWING PARTICLE FIELD (Hundreds of glowing particles with individual vertex colors)
function MultiColorFlowField({
  theme,
  isHovered,
  flowSpeed,
}: {
  theme: FlowColorTheme;
  isHovered: boolean;
  flowSpeed: number;
}) {
  const count = 180;
  const pointsRef = useRef<THREE.Points>(null);
  const currentTheme = THEMES[theme];

  const [positions, colors, speeds, offsets] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const off = new Float32Array(count);

    const palette = currentTheme.particleColors;

    for (let i = 0; i < count; i++) {
      // Flow along bridge curve from X = -2.6 to +2.6
      const t = Math.random();
      const x = (t - 0.5) * 5.2;
      const y = Math.sin(t * Math.PI) * 0.9 + (Math.random() - 0.5) * 0.4;
      const z = (Math.random() - 0.5) * 0.8;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // Assign random vibrant theme color to this particle
      const chosenColor = palette[i % palette.length];
      col[i * 3] = chosenColor.r;
      col[i * 3 + 1] = chosenColor.g;
      col[i * 3 + 2] = chosenColor.b;

      spd[i] = 0.012 + Math.random() * 0.022;
      off[i] = Math.random() * Math.PI * 2;
    }

    return [pos, col, spd, off];
  }, [count, currentTheme]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const speedMult = (isHovered ? 2.6 : 1.2) * flowSpeed;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      // Flow forward
      pos[i * 3] += speeds[i] * speedMult * delta * 60;

      // Fluid harmonic vertical wave motion
      const normalizedX = (pos[i * 3] + 2.6) / 5.2;
      const wave = Math.sin(Math.max(0, Math.min(1, normalizedX)) * Math.PI);
      pos[i * 3 + 1] = wave * 0.95 + Math.sin(t * 3 + offsets[i]) * 0.12;
      pos[i * 3 + 2] = Math.cos(t * 2.5 + offsets[i]) * 0.35;

      // Wrap around seamlessly
      if (pos[i * 3] > 2.6) {
        pos[i * 3] = -2.6;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.085}
        vertexColors
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 2. FLOWING HARMONIC WAVE RIBBONS (Continuous undulating energy bands)
function FlowRibbon({
  curveOffset,
  color,
  speed,
  thickness = 0.035,
}: {
  curveOffset: number;
  color: string;
  speed: number;
  thickness?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, 0, 0),
      new THREE.Vector3(-1.3, 0.75 + curveOffset * 0.25, curveOffset * 0.3),
      new THREE.Vector3(0, 1.1 + curveOffset * 0.35, 0),
      new THREE.Vector3(1.3, 0.75 - curveOffset * 0.25, -curveOffset * 0.3),
      new THREE.Vector3(2.6, 0, 0),
    ]);
  }, [curveOffset]);

  const tubeGeo = useMemo(() => {
    return new THREE.TubeGeometry(curve, 64, thickness, 8, false);
  }, [curve, thickness]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * speed;
    meshRef.current.rotation.x = Math.sin(t) * 0.08;
    meshRef.current.position.y = Math.sin(t * 1.5 + curveOffset) * 0.06;
  });

  return (
    <mesh ref={meshRef} geometry={tubeGeo}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.6}
        roughness={0.15}
        metalness={0.9}
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// 3. GLOWING LANGUAGE HUBS WITH ORBITING ENERGY RINGS
function LanguageHub({
  position,
  primaryColor,
  glowColor,
  label,
  subLabel,
  isHovered,
}: {
  position: [number, number, number];
  primaryColor: string;
  glowColor: string;
  label: string;
  subLabel: string;
  isHovered: boolean;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef1 = useRef<THREE.Mesh>(null);
  const ringRef2 = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const spd = isHovered ? 2.4 : 1.0;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.8 * spd;
      coreRef.current.rotation.x += delta * 0.4 * spd;
    }
    if (ringRef1.current) {
      ringRef1.current.rotation.z += delta * 1.2 * spd;
      ringRef1.current.rotation.x += delta * 0.6 * spd;
    }
    if (ringRef2.current) {
      ringRef2.current.rotation.z -= delta * 1.0 * spd;
      ringRef2.current.rotation.y += delta * 0.8 * spd;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.8}>
      <group position={position}>
        {/* Wireframe outer sphere */}
        <Sphere ref={coreRef} args={[0.85, 24, 24]}>
          <meshStandardMaterial
            color={primaryColor}
            emissive={glowColor}
            emissiveIntensity={isHovered ? 2.0 : 1.2}
            roughness={0.2}
            metalness={0.8}
            wireframe={true}
          />
        </Sphere>

        {/* Glowing inner core */}
        <Sphere args={[0.48, 16, 16]}>
          <meshBasicMaterial color={glowColor} transparent opacity={isHovered ? 0.85 : 0.55} />
        </Sphere>

        {/* Orbiting Quantum Ring 1 */}
        <mesh ref={ringRef1}>
          <ringGeometry args={[1.05, 1.12, 32]} />
          <meshBasicMaterial
            color={glowColor}
            side={THREE.DoubleSide}
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Orbiting Quantum Ring 2 */}
        <mesh ref={ringRef2}>
          <ringGeometry args={[1.25, 1.3, 32]} />
          <meshBasicMaterial
            color={primaryColor}
            side={THREE.DoubleSide}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </Float>
  );
}

export interface ThreeBridgeProps {
  /** Drives the source (Kannada) hub + recording state. */
  micActive?: boolean;
  /** Speeds up the AI core / flow ribbons while translating. */
  translating?: boolean;
  /** Drives the target (English) hub while speech plays. */
  speaking?: boolean;
  /** Theme-driven colors (falls back to internal presets when omitted). */
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
}

// 4. MAIN THREE.JS 3D FLOW CONTAINER COMPONENT
export function ThreeBridge({
  micActive = false,
  translating = false,
  speaking = false,
  primaryColor,
  secondaryColor,
  accentColor,
}: ThreeBridgeProps) {
  const [theme, setTheme] = useState<FlowColorTheme>("aurora");
  const [flowSpeed, setFlowSpeed] = useState<number>(1.0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  if (!isClient) {
    return (
      <div className="w-full h-96 md:h-[450px] rounded-3xl bg-surface-muted/50 flex items-center justify-center animate-pulse">
        <span className="text-gray-400 text-sm font-mono">Initializing 3D Multi-Color Flow Engine...</span>
      </div>
    );
  }

  // 2D High-Tech Fallback for non-WebGL / Low-Spec devices
  if (!hasWebGL) {
    return (
      <div className="w-full h-96 md:h-[450px] rounded-3xl glass-panel relative flex items-center justify-between px-12 overflow-hidden">
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-3xl font-bold text-white shadow-glow-cyan">
            ಕ
          </div>
          <span className="text-xs text-cyan-400 mt-2 block font-mono font-bold">Kannada Hub</span>
        </div>
        <div className="flex-1 mx-8 relative flex flex-col items-center">
          <div className="w-full h-2 bg-gradient-to-r from-cyan-400 via-pink-500 to-violet-500 rounded-full animate-pulse shadow-glow-cyan" />
          <span className="mt-3 text-xs font-mono text-cyan-300 bg-surface-muted px-3 py-1 rounded-full border border-cyan-500/30">
            Multi-Color Flow Active • 380ms
          </span>
        </div>
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-500 to-pink-500 flex items-center justify-center text-3xl font-bold text-white shadow-glow-violet">
            En
          </div>
          <span className="text-xs text-violet-400 mt-2 block font-mono font-bold">Global English</span>
        </div>
      </div>
    );
  }

  const activeTheme = THEMES[theme];

  // Resolve colors: prefer externally-provided theme colors, else preset.
  const c0 = secondaryColor ?? activeTheme.colors[0] ?? "#00F0FF";
  const c1 = primaryColor ?? activeTheme.colors[1] ?? "#8B5CF6";
  const c2 = accentColor ?? activeTheme.colors[2] ?? "#EC4899";
  const c3 = activeTheme.colors[3] ?? "#10B981";
  const em1 = secondaryColor ?? activeTheme.emissive1;
  const em2 = accentColor ?? activeTheme.emissive2;

  // Pipeline activity: any live stage accelerates the flow + hubs.
  const pipelineActive = micActive || translating || speaking;
  const effectiveSpeed = (translating ? 2.0 : 1.0) * flowSpeed;

  return (
    <div
      className="relative w-full h-[400px] md:h-[480px] rounded-3xl overflow-hidden glass-panel border-white/10 group cursor-grab active:cursor-grabbing shadow-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Controls Overlay: Theme Switcher & Speed */}
      <div className="absolute top-4 inset-x-6 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        {/* Source language badge */}
        <div className="flex items-center gap-2 bg-background/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-cyan-500/30 shadow-glow-cyan">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-bold text-cyan-300 font-mono">
            ಕನ್ನಡ (Kannada Hub)
          </span>
        </div>

        {/* Interactive Theme Selector Buttons */}
        <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-md p-1 rounded-full border border-white/10">
          <Palette className="w-3.5 h-3.5 text-gray-400 ml-2 mr-1" />
          {(Object.keys(THEMES) as FlowColorTheme[]).map((tKey) => (
            <button
              key={tKey}
              onClick={() => setTheme(tKey)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                theme === tKey
                  ? "bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-sm"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {THEMES[tKey].name}
            </button>
          ))}
        </div>

        {/* Target language badge */}
        <div className="flex items-center gap-2 bg-background/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-pink-500/30 shadow-glow-violet">
          <span className="text-xs font-bold text-pink-300 font-mono">
            English (Global Hub)
          </span>
          <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
        </div>
      </div>

      {/* Bottom Status bar */}
      <div className="absolute bottom-4 inset-x-6 z-20 flex items-center justify-between text-xs text-gray-400 pointer-events-none">
        <span className="bg-background/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/5 font-mono text-[11px]">
          {isHovered ? "⚡ Flow Accelerated • 60 FPS" : "Hover or drag to rotate 3D energy stream"}
        </span>

        {/* Speed toggle */}
        <div className="pointer-events-auto flex items-center gap-2 bg-background/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/5">
          <Gauge className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[11px] font-mono">Flow:</span>
          {[0.8, 1.4, 2.2].map((spd, i) => (
            <button
              key={i}
              onClick={() => setFlowSpeed(spd)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                flowSpeed === spd ? "bg-cyan-500 text-black" : "text-gray-400 hover:text-white"
              }`}
            >
              {spd === 0.8 ? "1x" : spd === 1.4 ? "2x" : "3x"}
            </button>
          ))}
        </div>
      </div>

      {/* Three.js 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 5.8], fov: 48 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.9} />
        <pointLight position={[-4, 3, 2.5]} intensity={3.0} color={em1} />
        <pointLight position={[4, 3, 2.5]} intensity={3.0} color={em2} />
        <pointLight position={[0, -2, 2]} intensity={2.0} color={c1} />

        {/* Left Kannada Language Hub — active when microphone is live */}
        <LanguageHub
          position={[-2.4, 0, 0]}
          primaryColor={c0}
          glowColor={em1}
          label="ಕನ್ನಡ"
          subLabel="Kannada"
          isHovered={isHovered || micActive}
        />

        {/* Flowing Wave Ribbons with Multiple Colors */}
        <FlowRibbon curveOffset={0.0} color={c0} speed={0.8 * effectiveSpeed} thickness={0.038} />
        <FlowRibbon curveOffset={0.4} color={c1} speed={1.1 * effectiveSpeed} thickness={0.032} />
        <FlowRibbon curveOffset={-0.4} color={c2} speed={0.9 * effectiveSpeed} thickness={0.028} />
        <FlowRibbon curveOffset={0.7} color={c3} speed={1.3 * effectiveSpeed} thickness={0.024} />

        {/* Multi-Colored Flowing Particles */}
        <MultiColorFlowField theme={theme} isHovered={isHovered || pipelineActive} flowSpeed={effectiveSpeed} />

        {/* Right English Language Hub — active while speech plays */}
        <LanguageHub
          position={[2.4, 0, 0]}
          primaryColor={c1}
          glowColor={em2}
          label="English"
          subLabel="Global"
          isHovered={isHovered || speaking}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          maxPolarAngle={Math.PI / 1.7}
          minPolarAngle={Math.PI / 2.3}
        />
      </Canvas>
    </div>
  );
}
