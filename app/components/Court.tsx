"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Doodle, INK, ORANGE } from "./doodle";
import { Hot } from "./Hot";
import { Jeff, type JeffCtl } from "./Jeff";
import { sfx } from "../lib/sfx";

const BALL_HOME = new THREE.Vector3(-0.6, 0.62, 2.6);
const RIM = new THREE.Vector3(6.4, 4.7, 0);
const Y_LINE = 0.12;

type Props = {
  active: boolean;
  shootSignal: number;
  onHint: (t: string | null) => void;
  onScore: () => void;
};

/** A flat painted line on the court. */
function Line({ size, pos }: { size: [number, number]; pos: [number, number, number] }) {
  return <Doodle shape="box" args={[size[0], 0.05, size[1]]} position={pos} thick={1.1} />;
}

function Ring({ r, pos, arc, start = 0, color = INK }: { r: number; pos: [number, number, number]; arc?: number; start?: number; color?: string }) {
  return (
    <group position={pos} rotation={[Math.PI / 2, 0, 0]}>
      <Doodle shape="torus" args={arc ? [r, 0.04, arc] : [r, 0.04]} rotation={[0, 0, start]} color={color} thick={1.1} />
    </group>
  );
}

export default function Court({ active, shootSignal, onHint, onScore }: Props) {
  const ball = useRef<THREE.Group>(null);
  const net = useRef<THREE.Group>(null);
  const ctl = useRef<JeffCtl>({ ballY: 0.62, shoot: 0 });
  const st = useRef({
    mode: "idle" as "idle" | "shot" | "fall" | "back",
    t: 0,
    from: new THREE.Vector3(),
    seen: 0,
    beat: 0,
  });

  const shoot = () => {
    const s = st.current;
    if (s.mode !== "idle" || !ball.current) return;
    s.mode = "shot";
    s.t = 0;
    s.from.copy(ball.current.position);
    sfx.release();
  };

  useFrame(({ clock }, dt) => {
    const b = ball.current;
    if (!b) return;
    const s = st.current;
    if (shootSignal !== s.seen) {
      s.seen = shootSignal;
      shoot();
    }
    if (s.mode === "idle") {
      const ph = clock.elapsedTime * 3.4;
      b.position.set(BALL_HOME.x, BALL_HOME.y + Math.abs(Math.sin(ph)) * 0.8, BALL_HOME.z);
      b.rotation.x += dt * 1.2;
      const beat = Math.floor(ph / Math.PI);
      if (beat !== s.beat) {
        s.beat = beat;
        if (active) sfx.bounce();
      }
      ctl.current.shoot = 0;
    } else if (s.mode === "shot") {
      s.t = Math.min(1, s.t + dt / 1.25);
      const k = s.t;
      b.position.x = THREE.MathUtils.lerp(s.from.x, RIM.x, k);
      b.position.z = THREE.MathUtils.lerp(s.from.z, RIM.z, k);
      b.position.y = THREE.MathUtils.lerp(s.from.y, RIM.y, k) + 4.2 * 4 * k * (1 - k);
      b.rotation.x -= dt * 7;
      ctl.current.shoot = Math.min(0.999, k * 1.4);
      if (k >= 1) {
        s.mode = "fall";
        s.t = 0;
        ctl.current.shoot = 0;
        onScore();
        sfx.swish();
        sfx.cheer();
      }
    } else if (s.mode === "fall") {
      s.t = Math.min(1, s.t + dt / 0.55);
      b.position.set(RIM.x, THREE.MathUtils.lerp(RIM.y, BALL_HOME.y, s.t * s.t), RIM.z);
      if (s.t >= 1) {
        s.mode = "back";
        s.t = 0;
        s.from.copy(b.position);
        if (active) sfx.bounce();
      }
    } else {
      s.t = Math.min(1, s.t + dt / 0.7);
      b.position.lerpVectors(s.from, BALL_HOME, s.t);
      b.position.y += Math.sin(s.t * Math.PI) * 0.8;
      if (s.t >= 1) s.mode = "idle";
    }
    ctl.current.ballY = b.position.y;
    if (net.current) {
      const pulse = s.mode === "fall" ? 1 + Math.sin(s.t * Math.PI) * 0.18 : 1;
      net.current.scale.y = THREE.MathUtils.damp(net.current.scale.y, pulse, 14, dt);
    }
  });

  const A3 = 0.8; // half-angle of the three-point arc

  return (
    <group>
      {/* floor slab (deep, so it reads as a raised platform on the curved ground) */}
      <Doodle shape="box" args={[16.6, 2.4, 10.6]} position={[0.25, -1.1, 0]} thick={2.6} />

      {/* boundary + midcourt */}
      <Line size={[15.8, 0.1]} pos={[0.25, Y_LINE, 4.8]} />
      <Line size={[15.8, 0.1]} pos={[0.25, Y_LINE, -4.8]} />
      <Line size={[0.1, 9.7]} pos={[8, Y_LINE, 0]} />
      <Line size={[0.1, 9.7]} pos={[-7.6, Y_LINE, 0]} />
      <Ring r={1.6} pos={[-7.6, Y_LINE, 0]} />

      {/* key, free-throw circle, lane marks */}
      <Doodle shape="box" args={[4.8, 0.05, 4.4]} position={[5.6, 0.13, 0]} color={ORANGE} thick={1.4} />
      <Ring r={1.8} pos={[3.2, 0.13, 0]} color={ORANGE} />
      {[7, 6, 5].map((x) =>
        [-1, 1].map((s) => <Line key={`${x}${s}`} size={[0.22, 0.12]} pos={[x, Y_LINE, s * 2.3]} />)
      )}

      {/* three-point line */}
      <Ring r={6.4} pos={[6.4, Y_LINE, 0]} arc={A3 * 2} start={Math.PI - A3} />
      <Line size={[6.2, 0.1]} pos={[4.9, Y_LINE, 4.55]} />
      <Line size={[6.2, 0.1]} pos={[4.9, Y_LINE, -4.55]} />

      {/* hoop: padded base, pole, arm, backboard, rim, net */}
      <Doodle shape="box" args={[1.3, 1.7, 1.8]} position={[9.8, 0.85, 0]} color={ORANGE} thick={2} />
      <Doodle shape="cyl" args={[0.15, 0.19, 6.4, 14]} position={[9.8, 3.7, 0]} />
      <Doodle shape="box" args={[2.8, 0.2, 0.2]} position={[8.5, 6.5, 0]} thick={1.6} />
      <Doodle shape="box" args={[0.14, 2.3, 3.4]} position={[7.3, 5.6, 0]} />
      <Doodle shape="box" args={[0.05, 1.0, 1.4]} position={[7.2, 5.0, 0]} color={ORANGE} thick={1.4} />
      <Doodle shape="box" args={[0.7, 0.1, 0.3]} position={[6.95, RIM.y - 0.08, 0]} thick={1.3} />
      <Doodle shape="torus" args={[0.8, 0.06]} rotation={[Math.PI / 2, 0, 0]} position={[RIM.x, RIM.y - 0.1, 0]} color={ORANGE} thick={2} />
      <group ref={net} position={[RIM.x, RIM.y - 0.1, 0]}>
        {[0.45, 0.85].map((y, i) => (
          <Doodle key={y} shape="torus" args={[0.74 - i * 0.22, 0.025]} rotation={[Math.PI / 2, 0, 0]} position={[0, -y * 0.5, 0]} thick={1.2} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return <Doodle key={i} shape="cyl" args={[0.02, 0.02, 0.9, 5]} position={[Math.cos(a) * 0.58, -0.5, Math.sin(a) * 0.58]} thick={1} />;
        })}
      </group>

      {/* bleachers */}
      {[0, 1].map((i) => (
        <Doodle key={i} shape="box" args={[10.5, 1.1 + i * 0.9 + 1.2, 1.2]} position={[-1.6, (1.1 + i * 0.9 - 1.2) / 2, -6.1 - i * 1.15]} thick={2} />
      ))}
      {[-5.8, -3.4, -1.0, 1.4].map((x) => (
        <Doodle key={x} shape="box" args={[0.7, 0.35, 0.5]} position={[x, 1.35, -6.1]} color={ORANGE} thick={1.3} />
      ))}

      {/* bench, ball cart, water cooler */}
      <Doodle shape="box" args={[3.6, 0.22, 0.8]} position={[3.2, 0.9, 6.2]} thick={1.6} />
      <Doodle shape="box" args={[0.2, 0.8, 0.6]} position={[1.7, 0.45, 6.2]} thick={1.4} />
      <Doodle shape="box" args={[0.2, 0.8, 0.6]} position={[4.7, 0.45, 6.2]} thick={1.4} />
      <group position={[-5.2, 0, 6.2]}>
        <Doodle shape="box" args={[1.9, 0.12, 1.1]} position={[0, 0.9, 0]} thick={1.5} />
        <Doodle shape="box" args={[0.1, 0.9, 0.1]} position={[-0.8, 0.45, 0]} thick={1.2} />
        <Doodle shape="box" args={[0.1, 0.9, 0.1]} position={[0.8, 0.45, 0]} thick={1.2} />
        {[-0.5, 0.5].map((x) => (
          <Doodle key={x} shape="sphere" args={[0.4, 14, 10]} position={[x, 1.35, 0]} color={ORANGE} thick={1.6} />
        ))}
      </group>
      <group position={[-8.6, 0, -2.4]}>
        <Doodle shape="box" args={[0.9, 0.8, 0.9]} position={[0, 0.4, 0]} thick={1.6} />
        <Doodle shape="cyl" args={[0.42, 0.42, 1.2, 14]} position={[0, 1.4, 0]} color={ORANGE} thick={1.8} />
      </group>

      {/* flood lights */}
      {[[-8.4, -7.2], [10.6, 6.2]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <Doodle shape="cyl" args={[0.14, 0.2, 5.4, 10]} position={[0, 2.7, 0]} thick={1.8} />
          <Doodle shape="box" args={[1.5, 0.5, 0.6]} position={[0, 5.6, 0]} color={ORANGE} thick={1.8} />
        </group>
      ))}

      {/* Jeffrey + ball */}
      <Jeff mode="dribble" ctl={ctl} position={[-2.2, 0, 2.6]} />
      <Hot label="take a shot" onHint={onHint} onClick={shoot}>
        <group ref={ball} position={BALL_HOME}>
          <Doodle shape="sphere" args={[0.62]} color={ORANGE} thick={2.4}>
            <Doodle shape="torus" args={[0.63, 0.012]} thick={1.1} color={INK} />
            <Doodle shape="torus" args={[0.63, 0.012]} rotation={[0, Math.PI / 2, 0]} thick={1.1} />
            <Doodle shape="box" args={[1.27, 0.02, 0.02]} thick={1.1} />
          </Doodle>
        </group>
      </Hot>
    </group>
  );
}
