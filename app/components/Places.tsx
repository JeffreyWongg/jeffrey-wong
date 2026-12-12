"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Doodle, INK, ORANGE } from "./doodle";
import { Hot } from "./Hot";
import { PROJECTS } from "../lib/content";

type Hint = { onHint: (t: string | null) => void };
const PAPER = "#f4efe2";

/** A little ring that rises and shrinks away, like steam. */
function Steam({ position }: { position: [number, number, number] }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (!g) return;
      const k = (clock.elapsedTime * 0.35 + i / 3) % 1;
      g.position.y = k * 2.2;
      g.position.x = Math.sin(k * 6 + i) * 0.25;
      g.scale.setScalar(Math.max(0.01, 1 - k * 0.9));
    });
  });
  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <Doodle shape="torus" args={[0.22, 0.03, Math.PI * 1.5]} thick={1.2} />
        </group>
      ))}
    </group>
  );
}

function Pine({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
  return (
    <group position={position} scale={s}>
      <Doodle shape="cyl" args={[0.2, 0.26, 1.2, 8]} position={[0, 0.6, 0]} thick={1.6} />
      <Doodle shape="cone" args={[1.2, 2.4, 8]} position={[0, 2.2, 0]} thick={2} />
      <Doodle shape="cone" args={[0.9, 2, 8]} position={[0, 3.4, 0]} thick={2} />
    </group>
  );
}
export { Pine };

/* ───────────── about: a little house ───────────── */

export function House({ onHint }: Hint) {
  return (
    <group>
      <Hot label="home sweet home" onHint={onHint} position={[1.5, 0, -1]}>
        <Doodle shape="box" args={[6.4, 3.8, 4.6]} position={[0, 1.9, 0]} thick={2.4} />
        <Doodle shape="cone" args={[5.4, 2.6, 4]} rotation={[0, Math.PI / 4, 0]} position={[0, 5.1, 0]} color={ORANGE} thick={2.4} />
        <Doodle shape="box" args={[0.7, 1.4, 0.7]} position={[1.8, 6.2, -0.4]} thick={1.8} />
        <Doodle shape="box" args={[1.2, 2.2, 0.12]} position={[-1.4, 1.1, 2.35]} color={ORANGE} thick={1.8} />
        <Doodle shape="sphere" args={[0.09, 8, 6]} position={[-1.05, 1.1, 2.45]} solid thick={1} />
        {[1.6, -0.2].map((x) => (
          <group key={x} position={[x + 0.6, 2.3, 2.35]}>
            <Doodle shape="box" args={[1.3, 1.2, 0.1]} thick={1.6} />
            <Doodle shape="box" args={[0.05, 1.2, 0.14]} thick={1} />
            <Doodle shape="box" args={[1.3, 0.05, 0.14]} thick={1} />
          </group>
        ))}
        {/* driveway hoop on the side wall */}
        <Doodle shape="box" args={[0.1, 1.2, 1.7]} position={[3.3, 3.0, 0.4]} thick={1.4} />
        <Doodle shape="torus" args={[0.45, 0.04]} rotation={[Math.PI / 2, 0, 0]} position={[3.75, 2.6, 0.4]} color={ORANGE} thick={1.6} />
      </Hot>
      {/* path, fence, flowers, lamp */}
      {[0, 1, 2, 3].map((i) => (
        <Doodle key={i} shape="cyl" args={[0.5, 0.5, 0.08, 12]} position={[-0.0 - i * 0.15, 0.06, 3.6 + i * 1.1]} thick={1.4} />
      ))}
      {[-5, -4.2, -3.4, -2.6, 4.2, 5, 5.8, 6.6].map((x) => (
        <Doodle key={x} shape="box" args={[0.2, 1.1, 0.12]} position={[x - 1, 0.55, 5]} thick={1.3} />
      ))}
      <Doodle shape="box" args={[3, 0.1, 0.1]} position={[-4.1, 0.7, 5]} thick={1.2} />
      <Doodle shape="box" args={[3, 0.1, 0.1]} position={[4.6, 0.7, 5]} thick={1.2} />
      {[-4, -3.2, -2.4].map((x, i) => (
        <group key={x} position={[x - 1.8, 0, 3.6]}>
          <Doodle shape="cyl" args={[0.03, 0.03, 0.9 + i * 0.15, 5]} position={[0, 0.45, 0]} thick={1} />
          <Doodle shape="sphere" args={[0.24, 8, 6]} position={[0, 1 + i * 0.15, 0]} color={ORANGE} thick={1.4} />
        </group>
      ))}
      <Doodle shape="cyl" args={[0.1, 0.14, 3.4, 8]} position={[-3.6, 1.7, 3]} thick={1.6} />
      <Doodle shape="sphere" args={[0.4, 10, 8]} position={[-3.6, 3.6, 3]} color={ORANGE} thick={1.6} />
      <Pine position={[-7.4, 0, -3]} s={1.1} />
      <Pine position={[8, 0, -2.5]} s={0.9} />
    </group>
  );
}

/* ───────────── food: picnic table + food truck ───────────── */

export function Kitchen({ onHint }: Hint) {
  return (
    <group>
      {/* food truck */}
      <Hot label="the food truck" onHint={onHint} position={[1.5, 0, -4.6]}>
        <Doodle shape="box" args={[8, 3.8, 3.2]} position={[0, 2.5, 0]} thick={2.4} />
        <Doodle shape="box" args={[2.6, 2.6, 3.0]} position={[-4.9, 1.9, 0]} thick={2.2} />
        <Doodle shape="box" args={[4.4, 1.5, 0.12]} position={[0.6, 2.9, 1.65]} thick={1.6} />
        <Doodle shape="box" args={[5, 0.2, 1.5]} position={[0.6, 3.8, 2.2]} rotation={[0.28, 0, 0]} color={ORANGE} thick={2} />
        <Doodle shape="box" args={[1.5, 0.9, 0.4]} position={[0.6, 5.2, 0]} color={ORANGE} thick={2} />
        {[-3.2, 2.8].map((x) => (
          <Doodle key={x} shape="cyl" args={[0.8, 0.8, 0.5, 18]} rotation={[Math.PI / 2, 0, 0]} position={[x, 0.8, 1.45]} thick={2} />
        ))}
        <Steam position={[2.7, 4.7, 0]} />
      </Hot>

      {/* picnic table */}
      <group position={[-0.5, 0, 2]}>
        <Doodle shape="box" args={[6.4, 0.3, 2.6]} position={[0, 1.8, 0]} thick={2} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Doodle shape="box" args={[6.4, 0.22, 0.8]} position={[0, 0.95, s * 2.1]} thick={1.6} />
            <Doodle shape="box" args={[0.3, 1.9, 0.2]} position={[-2.5, 0.95, s * 0.9]} rotation={[s * 0.35, 0, 0]} thick={1.4} />
            <Doodle shape="box" args={[0.3, 1.9, 0.2]} position={[2.5, 0.95, s * 0.9]} rotation={[s * 0.35, 0, 0]} thick={1.4} />
          </group>
        ))}

        {/* ramen */}
        <Hot label="ramen. always ramen." onHint={onHint} position={[-1.7, 1.95, 0]}>
          <group scale={0.55}>
            <Doodle shape="lathe" args={[0, 0, 0.9, 0, 1.5, 0.3, 2.15, 1.1, 2.3, 1.45, 2.05, 1.45, 1.9, 1.1, 1.45, 0.55, 0, 0.55]} />
            {[0.55, 1.0, 1.4].map((r, i) => (
              <Doodle key={r} shape="torus" args={[r, 0.1]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.62 + i * 0.01, 0]} color={ORANGE} thick={1.8} />
            ))}
            <Doodle shape="sphere" args={[0.5]} scale={[1, 0.75, 1]} position={[0.6, 0.85, 0.5]} thick={2}>
              <Doodle shape="sphere" args={[0.24]} position={[0, 0.2, 0]} color={ORANGE} thick={1.4} />
            </Doodle>
            <Doodle shape="cyl" args={[0.05, 0.05, 3.6, 8]} position={[-0.2, 2.2, 0.8]} rotation={[0.2, 0, 1.0]} thick={1.6} />
            <Doodle shape="cyl" args={[0.05, 0.05, 3.6, 8]} position={[0.1, 2.2, 1.0]} rotation={[0.2, 0, 0.92]} thick={1.6} />
          </group>
          <Steam position={[0, 0.9, 0]} />
        </Hot>

        {/* sushi plate */}
        <Hot label="sushi night" onHint={onHint} position={[0.4, 1.98, 0.3]}>
          <Doodle shape="cyl" args={[0.85, 0.7, 0.1, 20]} thick={1.6} />
          {[-0.4, 0.05, 0.5].map((x) => (
            <Doodle key={x} shape="cyl" args={[0.2, 0.2, 0.34, 12]} position={[x, 0.2, 0]} thick={1.4}>
              <Doodle shape="cyl" args={[0.2, 0.2, 0.07, 12]} position={[0, 0.2, 0]} color={ORANGE} thick={1.2} />
            </Doodle>
          ))}
        </Hot>

        {/* boba */}
        <Hot label="boba, 50% sugar" onHint={onHint} position={[2.2, 1.95, -0.2]}>
          <Doodle shape="cyl" args={[0.38, 0.28, 1.1, 16]} position={[0, 0.55, 0]} thick={1.8} />
          <Doodle shape="cyl" args={[0.4, 0.4, 0.07, 16]} position={[0, 1.13, 0]} thick={1.4} />
          <Doodle shape="cyl" args={[0.04, 0.04, 0.9, 6]} position={[0.1, 1.55, 0]} rotation={[0, 0, -0.18]} color={ORANGE} thick={1.3} />
          {[[-0.1, 0.12, 0.05], [0.08, 0.1, -0.1], [0.15, 0.15, 0.08]].map((p, i) => (
            <Doodle key={i} shape="sphere" args={[0.07, 8, 6]} position={p as [number, number, number]} solid thick={1} />
          ))}
        </Hot>

        {/* pizza + burger on the benches */}
        <Hot label="pizza at midnight" onHint={onHint} position={[-0.5, 1.12, 2.1]}>
          <Doodle shape="cyl" args={[0.75, 0.75, 0.08, 20]} color={ORANGE} thick={1.6} />
          {[[0.2, 0.2], [-0.3, 0.05], [0.0, -0.3]].map(([x, z], i) => (
            <Doodle key={i} shape="cyl" args={[0.11, 0.11, 0.05, 10]} position={[x, 0.07, z]} solid thick={1} />
          ))}
        </Hot>
        <Hot label="smash burger" onHint={onHint} position={[1.8, 1.12, -2.1]}>
          <Doodle shape="cyl" args={[0.55, 0.5, 0.18, 18]} position={[0, 0.1, 0]} color={ORANGE} thick={1.6} />
          <Doodle shape="cyl" args={[0.58, 0.58, 0.14, 18]} position={[0, 0.27, 0]} thick={1.4} />
          <Doodle shape="sphere" args={[0.55, 14, 10]} scale={[1, 0.6, 1]} position={[0, 0.34, 0]} color={ORANGE} thick={1.6} />
        </Hot>
      </group>

      <Pine position={[-8.2, 0, -1.5]} s={0.9} />
    </group>
  );
}

/* ───────────── projects: the tech desk ───────────── */

export function Desk({
  onHint,
  onPickProject,
  onOpenChat,
}: Hint & { onPickProject: (i: number) => void; onOpenChat: () => void }) {
  const bot = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!bot.current) return;
    bot.current.position.y = 2.55 + Math.sin(clock.elapsedTime * 2.2) * 0.08;
    bot.current.rotation.z = Math.sin(clock.elapsedTime * 1.4) * 0.07;
  });
  return (
    <group>
      <Doodle shape="box" args={[9, 0.3, 3.8]} position={[0, 2.4, 0]} />
      {[[-4.1, -1.6], [4.1, -1.6], [-4.1, 1.6], [4.1, 1.6]].map(([x, z], i) => (
        <Doodle key={i} shape="cyl" args={[0.14, 0.14, 2.3, 10]} position={[x, 1.15, z]} thick={1.8} />
      ))}
      <Doodle shape="box" args={[3.2, 0.9, 1.6]} position={[3.2, 1.7, 0.2]} thick={1.6} />

      {/* laptop */}
      <Hot label="projects live here" onHint={onHint} position={[-0.9, 2.55, 0.5]}>
        <Doodle shape="box" args={[3.1, 0.14, 2.1]} position={[0, 0.07, 0]} />
        <Doodle shape="box" args={[2.4, 0.04, 0.9]} position={[0, 0.17, 0.35]} thick={1.2} />
        <group position={[0, 0.14, -1.0]} rotation={[-0.28, 0, 0]}>
          <Doodle shape="box" args={[3.1, 2.1, 0.12]} position={[0, 1.05, 0]} />
          <Doodle shape="box" args={[2.7, 1.7, 0.04]} position={[0, 1.05, 0.08]} color={ORANGE} thick={1.4} />
        </group>
      </Hot>
      {/* second monitor */}
      <group position={[-3.3, 2.55, -0.9]} rotation={[0, 0.35, 0]}>
        <Doodle shape="cyl" args={[0.5, 0.6, 0.12, 14]} position={[0, 0.06, 0]} thick={1.5} />
        <Doodle shape="box" args={[0.18, 0.9, 0.12]} position={[0, 0.55, 0]} thick={1.4} />
        <Doodle shape="box" args={[2.4, 1.5, 0.12]} position={[0, 1.6, 0]} />
        <Doodle shape="box" args={[2.1, 1.2, 0.04]} position={[0, 1.6, 0.08]} thick={1.3} />
      </group>
      {/* lamp */}
      <group position={[-4.0, 2.55, 0.6]}>
        <Doodle shape="cyl" args={[0.35, 0.4, 0.1, 12]} thick={1.4} />
        <Doodle shape="cyl" args={[0.05, 0.05, 1.6, 6]} position={[0, 0.8, 0]} rotation={[0, 0, 0.3]} thick={1.3} />
        <Doodle shape="cone" args={[0.5, 0.6, 14]} position={[0.5, 1.7, 0]} rotation={[0, 0, Math.PI - 0.5]} color={ORANGE} thick={1.6} />
      </group>
      {/* mug, books, plant, headphones */}
      <Hot label="coffee, obviously" onHint={onHint} position={[2.0, 2.55, 0.9]}>
        <Doodle shape="cyl" args={[0.4, 0.36, 0.75, 16]} position={[0, 0.38, 0]} />
        <Doodle shape="torus" args={[0.2, 0.05]} position={[0.46, 0.38, 0]} thick={1.4} />
        <Steam position={[0, 0.8, 0]} />
      </Hot>
      {[0, 1, 2].map((i) => (
        <Doodle key={i} shape="box" args={[1.4 - i * 0.12, 0.26, 0.9]} position={[-2.6, 2.68 + i * 0.26, 1.1]} rotation={[0, i * 0.15, 0]} color={i === 1 ? ORANGE : INK} thick={1.5} />
      ))}
      <group position={[3.7, 2.55, -1.1]}>
        <Doodle shape="cyl" args={[0.38, 0.3, 0.6, 12]} position={[0, 0.3, 0]} thick={1.6} />
        {[-0.5, 0, 0.5].map((a) => (
          <Doodle key={a} shape="cone" args={[0.18, 1.1, 6]} position={[a * 0.7, 1.1, 0]} rotation={[0, 0, -a * 0.6]} color={ORANGE} thick={1.4} />
        ))}
      </group>
      <group position={[0.9, 2.65, 1.2]}>
        <Doodle shape="torus" args={[0.45, 0.07, Math.PI]} thick={1.4} />
        <Doodle shape="cyl" args={[0.18, 0.18, 0.22, 10]} position={[-0.45, 0, 0]} thick={1.3} />
        <Doodle shape="cyl" args={[0.18, 0.18, 0.22, 10]} position={[0.45, 0, 0]} thick={1.3} />
      </group>

      {/* assistant bot: click to chat */}
      <Hot label="my assistant — say hi" onHint={onHint} onClick={onOpenChat} position={[3.4, 0, 0]}>
        <group ref={bot} position={[0, 2.55, 0.1]}>
          <Doodle shape="box" args={[1.1, 0.9, 0.9]} position={[0, 0.6, 0]} thick={2} />
          <Doodle shape="cyl" args={[0.04, 0.04, 0.5, 6]} position={[0, 1.3, 0]} thick={1.3} />
          <Doodle shape="sphere" args={[0.12, 8, 6]} position={[0, 1.62, 0]} color={ORANGE} solid thick={1.3} />
          {[-0.25, 0.25].map((x) => (
            <Doodle key={x} shape="sphere" args={[0.1, 8, 6]} position={[x, 0.68, 0.46]} scale={[1, 1.3, 0.5]} solid thick={1.2} />
          ))}
          <Doodle shape="box" args={[0.4, 0.05, 0.05]} position={[0, 0.4, 0.46]} thick={1.1} />
        </group>
      </Hot>

      {/* project cards */}
      {PROJECTS.map((p, i) => (
        <Hot
          key={p.slug}
          label={p.name}
          onHint={onHint}
          onClick={() => onPickProject(i)}
          position={[-3 + i * 3, 5.2 + (i % 2) * 0.35, -1.6]}
        >
          <group rotation={[0, 0, (i - 1) * 0.1]}>
            <Doodle shape="box" args={[2.2, 1.6, 0.08]} color={i === 1 ? ORANGE : INK} />
            <Doodle shape="box" args={[1.6, 0.08, 0.04]} position={[0, -0.45, 0.07]} thick={1.2} />
          </group>
        </Hot>
      ))}
    </group>
  );
}

/* ───────────── experience: scoreboard ───────────── */

export function Scoreboard({ onHint }: Hint) {
  return (
    <group>
      <Doodle shape="cyl" args={[0.2, 0.24, 3.4, 12]} position={[-3.8, 1.7, -0.8]} />
      <Doodle shape="cyl" args={[0.2, 0.24, 3.4, 12]} position={[3.8, 1.7, -0.8]} />
      <Hot label="the season log" onHint={onHint} position={[0, 3.6, -0.4]}>
        <Doodle shape="box" args={[9.6, 3.4, 0.6]} />
        <Doodle shape="box" args={[8.8, 3.4, 0.1]} position={[0, 0, 0.36]} thick={1.4} />
        <Doodle shape="box" args={[1.8, 1.0, 0.12]} position={[-2.7, 0.5, 0.45]} color={ORANGE} thick={1.4} />
        <Doodle shape="box" args={[1.8, 1.0, 0.12]} position={[2.7, 0.5, 0.45]} color={ORANGE} thick={1.4} />
        <Doodle shape="cyl" args={[0.7, 0.7, 0.14, 24]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.5, 0.45]} thick={1.6} />
        {[-2, -1, 0, 1, 2].map((i) => (
          <Doodle key={i} shape="box" args={[0.7, 0.14, 0.1]} position={[i * 1.2, -0.95, 0.45]} thick={1.2} />
        ))}
        {[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x) => (
          <Doodle key={x} shape="sphere" args={[0.16, 8, 6]} position={[x, 2.45, 0]} color={ORANGE} solid thick={1.2} />
        ))}
      </Hot>
      {/* championship banners */}
      {[-6.2, 6.2].map((x, i) => (
        <group key={x} position={[x, 3.6, 0.2]} rotation={[0, 0, i ? -0.04 : 0.04]}>
          <Doodle shape="box" args={[1.5, 3, 0.08]} color={i ? INK : ORANGE} thick={1.8} />
          <Doodle shape="cone" args={[0.75, 0.9, 3]} position={[0, -1.9, 0]} rotation={[0, 0, Math.PI]} color={i ? INK : ORANGE} thick={1.8} />
        </group>
      ))}
      {/* trophy */}
      <Hot label="trophy shelf (coming soon)" onHint={onHint} position={[-5, 0, 3]}>
        <Doodle shape="box" args={[1.4, 0.8, 1.4]} position={[0, 0.4, 0]} thick={1.8} />
        <Doodle shape="lathe" args={[0, 0, 0.35, 0.05, 0.25, 0.5, 0.6, 1.4, 0.75, 1.9, 0.6, 1.9, 0.4, 1.4, 0.2, 0.8, 0, 0.7]} position={[0, 0.8, 0]} color={ORANGE} thick={1.8} />
        {[-1, 1].map((s) => (
          <Doodle key={s} shape="torus" args={[0.3, 0.05]} position={[s * 0.75, 2.2, 0]} thick={1.4} />
        ))}
      </Hot>
      {/* bench + ball */}
      <Doodle shape="box" args={[4.2, 0.3, 1]} position={[1.2, 1.0, 3.6]} />
      <Doodle shape="box" args={[0.3, 1, 0.9]} position={[-0.6, 0.5, 3.6]} thick={1.6} />
      <Doodle shape="box" args={[0.3, 1, 0.9]} position={[3, 0.5, 3.6]} thick={1.6} />
      <Doodle shape="sphere" args={[0.5, 14, 10]} position={[3.8, 0.5, 1.8]} color={ORANGE} thick={2}>
        <Doodle shape="torus" args={[0.51, 0.01]} thick={1} />
      </Doodle>
      <Pine position={[8.4, 0, 1]} s={1} />
    </group>
  );
}

/* ───────────── contact: mailbox ───────────── */

export function Mailbox({ onHint }: Hint) {
  const env = useRef<THREE.Group>(null);
  const plane = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (env.current) {
      env.current.position.y = 5.6 + Math.sin(t * 1.6) * 0.25;
      env.current.rotation.z = Math.sin(t * 1.1) * 0.12;
    }
    if (plane.current) {
      plane.current.position.set(Math.cos(t * 0.6) * 7, 6.5 + Math.sin(t * 1.2) * 0.5, Math.sin(t * 0.6) * 3);
      plane.current.rotation.y = -t * 0.6;
    }
  });
  return (
    <group>
      <group rotation={[0, -0.7, 0]}>
        <Doodle shape="cyl" args={[0.2, 0.26, 3.4, 12]} position={[0, 1.7, 0]} />
        <Hot label="write me" onHint={onHint}>
          <Doodle shape="box" args={[3.4, 1.6, 2.2]} position={[0, 4.0, 0]} />
          <Doodle shape="cyl" args={[1.1, 1.1, 3.4, 20]} rotation={[0, 0, Math.PI / 2]} position={[0, 4.8, 0]} />
          <Doodle shape="box" args={[0.16, 1.5, 0.5]} position={[1.8, 4.6, 0.5]} color={ORANGE} thick={1.8} />
          <Doodle shape="box" args={[0.2, 0.3, 0.9]} position={[1.7, 5.3, 0.5]} color={ORANGE} thick={1.6} />
        </Hot>
      </group>
      <group ref={env} position={[-3.8, 5.6, 0.5]}>
        <Doodle shape="box" args={[1.9, 1.2, 0.08]} thick={1.8} />
        <Doodle shape="cone" args={[1.05, 0.6, 3]} rotation={[0, 0, Math.PI]} position={[0, 0.3, 0.06]} color={ORANGE} thick={1.4} />
      </group>
      {/* paper plane circling */}
      <group ref={plane}>
        <Doodle shape="cone" args={[0.35, 1.3, 3]} rotation={[0, 0, -Math.PI / 2]} color={ORANGE} thick={1.5} />
      </group>
      {/* parcels */}
      <Doodle shape="box" args={[1.6, 1.1, 1.3]} position={[-4.2, 0.55, 3]} thick={1.8} />
      <Doodle shape="box" args={[1.1, 0.8, 1]} position={[-4.1, 1.5, 3]} rotation={[0, 0.3, 0]} color={ORANGE} thick={1.8} />
      {/* signpost */}
      <group position={[5.6, 0, 1.2]}>
        <Doodle shape="cyl" args={[0.12, 0.16, 4.2, 10]} position={[0, 2.1, 0]} thick={1.6} />
        {["email", "github", "linkedin"].map((label, i) => (
          <Hot key={label} label={label} onHint={onHint} position={[0, 3.7 - i * 0.8, 0]}>
            <Doodle shape="box" args={[2.3, 0.55, 0.1]} position={[i % 2 ? 1.0 : -1.0, 0, 0.1]} color={i === 1 ? ORANGE : INK} thick={1.5} />
          </Hot>
        ))}
      </group>
      {[-1.6, -0.9].map((x, i) => (
        <group key={x} position={[x + 6.5, 0, 3.6]}>
          <Doodle shape="cyl" args={[0.03, 0.03, 0.9 + i * 0.2, 5]} position={[0, 0.45, 0]} thick={1} />
          <Doodle shape="sphere" args={[0.24, 8, 6]} position={[0, 1 + i * 0.2, 0]} color={ORANGE} thick={1.4} />
        </group>
      ))}
    </group>
  );
}

export { PAPER };
