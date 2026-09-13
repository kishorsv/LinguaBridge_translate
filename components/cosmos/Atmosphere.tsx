"use client";
import { useMemo } from "react";
import * as THREE from "three";

/** Outer-glow atmosphere shell using an additive-blend shader. */
export default function Atmosphere({ reduced = false }: { reduced?: boolean }) {
  const glowColor = useMemo(() => new THREE.Color("#38bdf8"), []);
  const vertexShader = /* glsl */ `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const fragmentShader = /* glsl */ `
    uniform vec3 glowColor;
    uniform float intensity;
    varying vec3 vNormal;
    void main() {
      float a = pow(0.65 - dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 3.0);
      gl_FragColor = vec4(glowColor * a * intensity, a * intensity);
    }
  `;
  return (
    <mesh scale={reduced ? 1.03 : 1.08} renderOrder={5}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        attach="material"
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{ glowColor: { value: glowColor }, intensity: { value: reduced ? 0.3 : 0.6 } }}
        blending={THREE.AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

