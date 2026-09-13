"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Semi-transparent, slowly-scrolling cloud shell. */
export default function CloudLayer() {
  const ref = useRef<THREE.Mesh>(null!);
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

