"use client";

import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { sfx } from "../lib/sfx";

/** Hover + click target: grows a touch, shows a hint label, plays a tick. */
export function Hot({
  label,
  onClick,
  onHint,
  children,
  position,
  rotation,
}: {
  label: string;
  onClick?: () => void;
  onHint: (t: string | null) => void;
  children: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const g = useRef<THREE.Group>(null);
  const hover = useRef(false);
  useFrame((_, dt) => {
    if (!g.current) return;
    const s = THREE.MathUtils.damp(g.current.scale.x, hover.current ? 1.06 : 1, 10, dt);
    g.current.scale.setScalar(s);
  });
  return (
    <group
      ref={g}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover.current = true;
        document.body.style.cursor = "pointer";
        sfx.hover();
        onHint(label);
      }}
      onPointerOut={() => {
        hover.current = false;
        document.body.style.cursor = "";
        onHint(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        sfx.click();
        onClick?.();
      }}
    >
      {children}
    </group>
  );
}
