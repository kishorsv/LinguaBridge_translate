"use client";
import { useMemo } from "react";
import * as THREE from "three";

interface StarFieldProps {
  count?: number;
}

/** Spherical star shell with a gentle twinkle. */
export default function StarField({ count = 1500 }: StarFieldProps) {
  const geometry = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 16;
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      a[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      a[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      a[i * 3 + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return geo;
  }, [count]);

  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.03} sizeAttenuation color="#ffffff" transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}
