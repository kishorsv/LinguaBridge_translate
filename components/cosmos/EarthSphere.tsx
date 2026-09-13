"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * CC0 planet texture set by "virtualizaSUPerTiny".
 * https://github.com/virtualizaSUPerTiny/supertiny  — public-domain planetary textures.
 * Swap any URL to restyle.
 */
export const EARTH_TEXTURES = {
  day: "https://cdn.jsdelivr.net/gh/virtualizaSUPerTiny/supertiny@main/planets/earth_day_1k.jpg",
  bump: "https://cdn.jsdelivr.net/gh/virtualizaSUPerTiny/supertiny@main/planets/earth_bump_1k.jpg"
};

function useTexture(url: string) {
  return useMemo(() => {
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [url]);
}

export default function EarthSphere({ reduced = false }: { reduced?: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const day = useTexture(EARTH_TEXTURES.day);
  const bump = useTexture(EARTH_TEXTURES.bump);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 96, 96), []);

  useFrame(() => {
    if (!reduced && mesh.current) mesh.current.rotation.y += 0.0004;
  });

  return (
        <mesh ref={mesh} geometry={geo}>
      <meshStandardMaterial
        map={day}
        bumpMap={bump}
        bumpScale={0.04}
        metalness={0.1}
        roughness={0.85}
      />
        </mesh>
  );
}

