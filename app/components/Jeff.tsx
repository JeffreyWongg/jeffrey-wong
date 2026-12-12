"use client";

import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Doodle, INK, ORANGE } from "./doodle";

const PAPER = "#f4efe2";
const ARM = 1.1;

export type JeffCtl = {
  /** height of the ball centre, for syncing the dribbling hand */
  ballY: number;
  /** 0 = not shooting, 0..1 = shot in progress */
  shoot: number;
};

type Props = {
  mode?: "dribble" | "wave" | "idle";
  ctl?: RefObject<JeffCtl>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** A chibi doodle of Jeffrey: slim face, big black eyes, straight black hair. */
export function Jeff({ mode = "idle", ctl, position, rotation, scale = 1 }: Props) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armBall = useRef<THREE.Group>(null); // +x side
  const armOther = useRef<THREE.Group>(null); // -x side

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const c = ctl?.current;
    const shoot = c && c.shoot > 0 && c.shoot < 1 ? c.shoot : 0;
    let a = 0.3; // +x arm angle
    let b = -0.3; // -x arm angle
    let y = Math.sin(t * 2) * 0.03;

    if (mode === "dribble") {
      const hand = (c?.ballY ?? 0.6) + 0.72;
      a = Math.acos(THREE.MathUtils.clamp((2.55 - hand) / ARM, -1, 1));
      b = -0.45 + Math.sin(t * 3.4) * 0.05;
      y = Math.abs(Math.sin(t * 3.4)) * 0.05;
    } else if (mode === "wave") {
      a = 2.65 + Math.sin(t * 7) * 0.3;
      b = -0.25;
    }
    if (shoot) {
      const up = Math.sin(Math.min(1, shoot * 2.2) * Math.PI * 0.5);
      a = THREE.MathUtils.lerp(a, 2.9, up);
      b = THREE.MathUtils.lerp(b, -2.5, up);
      y = Math.sin(Math.min(1, shoot * 1.6) * Math.PI) * 0.9;
    }
    if (armBall.current) armBall.current.rotation.z = THREE.MathUtils.damp(armBall.current.rotation.z, a, 18, dt);
    if (armOther.current) armOther.current.rotation.z = THREE.MathUtils.damp(armOther.current.rotation.z, b, 18, dt);
    if (root.current) root.current.position.y = y;
    if (head.current) head.current.rotation.z = Math.sin(t * 1.3) * 0.04;
  });

  const arm = (side: 1 | -1, ref: RefObject<THREE.Group | null>) => (
    <group ref={ref} position={[side * 0.56, 2.55, 0]}>
      <Doodle shape="cyl" args={[0.1, 0.1, ARM, 8]} position={[0, -ARM / 2, 0]} thick={1.6} />
      <Doodle shape="sphere" args={[0.16]} position={[0, -ARM - 0.02, 0]} thick={1.6} solid />
    </group>
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={root}>
        {/* shoes + legs */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Doodle shape="sphere" args={[0.28]} position={[s * 0.26, 0.15, 0.1]} scale={[1, 0.6, 1.5]} color={ORANGE} thick={1.8} />
            <Doodle shape="cyl" args={[0.12, 0.12, 0.95, 8]} position={[s * 0.26, 0.65, 0]} thick={1.6} />
          </group>
        ))}
        {/* shorts + jersey */}
        <Doodle shape="cyl" args={[0.44, 0.5, 0.75, 14]} position={[0, 1.45, 0]} thick={2} />
        <Doodle shape="cyl" args={[0.44, 0.4, 1.05, 14]} position={[0, 2.25, 0]} color={ORANGE} thick={2} />
        <Doodle shape="box" args={[0.22, 0.34, 0.04]} position={[0, 2.3, 0.45]} thick={1.2} />

        {arm(1, armBall)}
        {arm(-1, armOther)}

        {/* head */}
        <group ref={head} position={[0, 3.3, 0]}>
          <Doodle shape="sphere" args={[0.85, 24, 18]} scale={[0.86, 1.06, 0.9]} thick={2.2} />
          {/* hair: cap, back, sides, fringe */}
          <Doodle shape="sphere" args={[0.9, 22, 16]} scale={[0.92, 0.92, 0.96]} position={[0, 0.28, -0.14]} solid thick={2} />
          <Doodle shape="sphere" args={[0.72, 18, 14]} scale={[1, 1.1, 0.7]} position={[0, -0.2, -0.55]} solid thick={2} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Doodle shape="sphere" args={[0.3, 14, 10]} scale={[0.6, 1.3, 1]} position={[s * 0.74, 0.0, -0.08]} solid thick={1.8} />
              <Doodle shape="box" args={[0.34, 0.2, 0.16]} rotation={[0.2, 0, s * -0.35]} position={[s * 0.33, 0.7, 0.62]} solid thick={1.6} />
              {/* eyes + highlights + brows */}
              <Doodle shape="sphere" args={[0.17, 14, 10]} scale={[0.9, 1.35, 0.5]} position={[s * 0.31, -0.02, 0.76]} solid thick={1.4} />
              <Doodle shape="sphere" args={[0.045, 8, 6]} position={[s * 0.27, 0.08, 0.86]} color={PAPER} solid thick={0.8} />
              <Doodle shape="box" args={[0.3, 0.05, 0.05]} rotation={[0, 0, s * 0.12]} position={[s * 0.31, 0.3, 0.76]} solid thick={1.2} />
            </group>
          ))}
          <Doodle shape="box" args={[0.34, 0.2, 0.16]} rotation={[0.2, 0, 0]} position={[0, 0.76, 0.6]} solid thick={1.6} />
          <Doodle shape="box" args={[0.05, 0.16, 0.05]} position={[0, -0.2, 0.84]} thick={1.1} />
          <Doodle shape="torus" args={[0.16, 0.025, Math.PI]} rotation={[0, 0, Math.PI]} position={[0, -0.36, 0.78]} thick={1.2} />
        </group>
      </group>
    </group>
  );
}

export { INK };
