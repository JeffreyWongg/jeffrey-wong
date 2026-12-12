"use client";

import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Doodle, DoodleClock, ORANGE } from "./doodle";
import Court from "./Court";
import { Desk, House, Kitchen, Mailbox, Pine, Scoreboard } from "./Places";
import { FRAMES, R, capPoints, scatter } from "../lib/world";

export type SceneProps = {
  index: number;
  started: boolean;
  shootSignal: number;
  onHint: (text: string | null) => void;
  onScore: () => void;
  onPickProject: (i: number) => void;
  onOpenChat: () => void;
  onReady: () => void;
};

const OVERVIEW_R = R * 3.2;
/** content is drawn at 60% so each country sits below the planet's horizon */
const COUNTRY_SCALE = 0.6;

/** One "country": a plateau on the planet with its own content, oriented to the surface. */
function Country({
  i,
  cap,
  register,
  children,
}: {
  i: number;
  cap?: number;
  register: (i: number, g: THREE.Group | null) => void;
  children: ReactNode;
}) {
  const f = FRAMES[i];
  return (
    <group ref={(g) => register(i, g)} quaternion={f.q}>
      <group position={[0, R, 0]}>
        {cap && <Doodle shape="lathe" args={capPoints(cap)} thick={2} />}
        <group scale={COUNTRY_SCALE}>{children}</group>
      </group>
    </group>
  );
}

function Moon() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime * 0.12;
    g.current.position.set(Math.cos(t) * R * 1.55, 0, Math.sin(t) * R * 1.55);
    g.current.rotation.y = -t * 3;
  });
  return (
    <group rotation={[0.45, 0, 0.25]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <Doodle shape="torus" args={[R * 1.55, 0.12]} thick={1.2} />
      </group>
      <group ref={g}>
        <Doodle shape="sphere" args={[4.2, 24, 16]} color={ORANGE} thick={2.6}>
          <Doodle shape="torus" args={[4.25, 0.07]} thick={1.2} />
          <Doodle shape="torus" args={[4.25, 0.07]} rotation={[0, Math.PI / 2, 0]} thick={1.2} />
        </Doodle>
      </group>
    </group>
  );
}

function Rig({
  index,
  started,
  groups,
}: {
  index: number;
  started: boolean;
  groups: RefObject<(THREE.Group | null)[]>;
}) {
  const s = useRef({
    init: false,
    dir: new THREE.Vector3(),
    r: OVERVIEW_R,
    look: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
  });
  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), dir: new THREE.Vector3(), up: new THREE.Vector3() }),
    []
  );

  useFrame(({ camera, pointer, size }, dt) => {
    const st = s.current;
    const f = FRAMES[started ? index : 0];
    const wide = size.width > 820;

    tmp.pos
      .copy(f.P)
      .addScaledVector(f.n, (wide ? 8 : 11) + pointer.y * 0.3)
      .addScaledVector(f.z, wide ? 16 : 24)
      .addScaledVector(f.x, pointer.x * 0.5 + (wide ? -1.2 : 0));
    tmp.look.copy(f.P).addScaledVector(f.n, wide ? 3.6 : 0.5).addScaledVector(f.x, wide ? -1.2 : 0);
    let targetR = tmp.pos.length();
    tmp.dir.copy(tmp.pos).normalize();
    tmp.up.copy(f.n);
    if (!started) {
      targetR = OVERVIEW_R;
      tmp.dir.copy(f.n);
      tmp.look.set(0, 0, 0);
      tmp.up.set(0, 1, 0);
    }

    if (!st.init) {
      st.init = true;
      st.dir.copy(tmp.dir);
      st.r = targetR;
      st.look.copy(tmp.look);
    }

    // zoom out while travelling, in again on arrival
    const lift = Math.min(1, st.dir.angleTo(tmp.dir) / 0.45) * R * 1.5;
    const k = 1 - Math.exp(-dt * 2.4);
    st.dir.lerp(tmp.dir, k).normalize();
    st.r += (targetR + lift - st.r) * k;
    st.look.lerp(tmp.look, k);
    st.up.lerp(tmp.up, k).normalize();

    camera.position.copy(st.dir).multiplyScalar(st.r);
    camera.up.copy(st.up);
    camera.lookAt(st.look);

    // don't draw countries on the far side of the planet
    groups.current.forEach((g, i) => {
      if (g) g.visible = FRAMES[i].n.dot(st.dir) > 0.1;
    });
  });
  return null;
}

export default function Scene({
  index,
  started,
  shootSignal,
  onHint,
  onScore,
  onPickProject,
  onOpenChat,
  onReady,
}: SceneProps) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const trees = useMemo(() => scatter(26), []);
  const register = (i: number, g: THREE.Group | null) => {
    groups.current[i] = g;
  };

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 38, position: [0, 0, OVERVIEW_R], near: 0.5, far: 600 }}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "fixed", inset: 0 }}
      onCreated={onReady}
    >
      <DoodleClock />
      <Rig index={index} started={started} groups={groups} />

      <Doodle shape="sphere" args={[R - 0.05, 72, 48]} thick={3.2} paper />
      <Moon />

      {trees.map((t, i) => (
        <group key={i} position={t.P} quaternion={t.q}>
          <Pine position={[0, -0.1, 0]} s={t.s} />
        </group>
      ))}

      <Country i={0} cap={10} register={register}>
        <Court active={started && index === 0} shootSignal={shootSignal} onHint={onHint} onScore={onScore} />
      </Country>
      <Country i={1} cap={9} register={register}>
        <House onHint={onHint} />
      </Country>
      <Country i={2} cap={9} register={register}>
        <Kitchen onHint={onHint} />
      </Country>
      <Country i={3} cap={9} register={register}>
        <Desk onHint={onHint} onPickProject={onPickProject} onOpenChat={onOpenChat} />
      </Country>
      <Country i={4} cap={9} register={register}>
        <Scoreboard onHint={onHint} />
      </Country>
      <Country i={5} cap={8} register={register}>
        <Mailbox onHint={onHint} />
      </Country>
    </Canvas>
  );
}
