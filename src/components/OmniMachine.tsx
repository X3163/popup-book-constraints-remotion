import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import {
  getAverageBadgeTexture,
  getGenericOutputCardTexture,
  getNotEqualTexture,
  getOmniFrontTexture,
  getOmniSideTexture,
  getOmniTopTexture,
  getPromptCardTexture,
} from '../textures';
import { clamp01, easeInOutCubic, easeOutBack, easeOutCubic, lerp, progress } from '../timeline';

interface PaperParticle {
  id: number;
  startFrame: number;
  duration: number;
  endX: number;
  endY: number;
  endZ: number;
  endRotY: number;
  arcHeight: number;
  onBook: boolean;
  ejectSide: number;
}

function generateParticles(): PaperParticle[] {
  let seed = 2026;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const list: PaperParticle[] = [];
  for (let i = 0; i < 48; i++) {
    const onBook = i % 3 !== 0; // ~32 sheets land on/around the book, ~16 near OMNI/desk
    const endX = onBook ? 2.6 + (rand() - 0.5) * 6.0 : -6.0 + (rand() - 0.3) * 5.2;
    const endZ = onBook ? (rand() - 0.42) * 3.4 : 0.4 + rand() * 2.2;
    const isActuallyOnBookTop =
      endX > 0.1 && endX < 5.1 && endZ > -1.0 && endZ < 1.25;
    list.push({
      id: i,
      startFrame: 928 + Math.floor((i / 48) * 62),
      duration: 24 + Math.floor(rand() * 14),
      endX,
      endY: (isActuallyOnBookTop ? 0.16 : 0.025) + (i % 7) * 0.01,
      endZ,
      endRotY: (rand() - 0.5) * 1.4,
      arcHeight: 1.5 + rand() * 1.8,
      onBook: isActuallyOnBookTop,
      ejectSide: endX >= 2.6 ? 1 : -1,
    });
  }
  return list;
}

export const OmniMachine: React.FC = () => {
  const frame = useCurrentFrame();

  const frontTex = useMemo(() => getOmniFrontTexture(), []);
  const topTex = useMemo(() => getOmniTopTexture(), []);
  const sideTex = useMemo(() => getOmniSideTexture(), []);
  const promptTex = useMemo(() => getPromptCardTexture(), []);
  const plainCardTex = useMemo(() => getGenericOutputCardTexture(false), []);
  const stampedCardTex = useMemo(() => getGenericOutputCardTexture(true), []);
  const avgTex = useMemo(() => getAverageBadgeTexture(), []);
  const notEqualTex = useMemo(() => getNotEqualTexture(), []);
  const particles = useMemo(() => generateParticles(), []);

  const boxMaterials = useMemo(() => {
    const plainSide = new THREE.MeshStandardMaterial({ color: '#b5afa1', roughness: 0.78 });
    return [
      new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.75 }), // +X right
      plainSide, // -X left
      new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.75 }), // +Y top
      plainSide, // -Y bottom
      new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.75 }), // +Z front
      plainSide, // -Z back
    ];
  }, [frontTex, topTex, sideTex]);

  // Machine cranking & vibration (Scene 1: 38-60, Scene 10: 925-995)
  const crank1 = progress(frame, 38, 60);
  const crank2 = progress(frame, 925, 998);
  const crankAngle = crank1 * Math.PI * 6 + crank2 * Math.PI * 16;

  const shakeAmp =
    (frame >= 38 && frame <= 60 ? 0.035 : 0) +
    (frame >= 925 && frame <= 995 ? 0.045 : 0);
  const shakeX = shakeAmp * Math.sin(frame * 2.7);
  const shakeY = Math.abs(shakeAmp * 0.7 * Math.cos(frame * 3.1));

  // Prompt card flying into top slot (0-39)
  const cardLift = easeInOutCubic(progress(frame, 4, 24));
  const cardDrop = easeInOutCubic(progress(frame, 24, 38));
  const cardVisible = frame < 39;
  const cardPos: [number, number, number] = [
    lerp(1.25, 0, cardLift),
    lerp(0.62, 2.55, cardLift) - cardDrop * 1.15,
    lerp(1.45, 0.08, cardLift),
  ];
  const cardRotX = lerp(-0.18, 0, cardLift);
  const cardRotY = lerp(-0.22, 0, cardLift);

  // First output card sliding out of bottom slot (56-72)
  const outSlide = easeOutCubic(progress(frame, 56, 72));
  const outVisible = frame >= 56;
  const isStamped = frame >= 81;

  // Wooden rubber stamp dropping down (72-95)
  const stampDown = easeOutCubic(progress(frame, 72, 81));
  const stampUp = easeInOutCubic(progress(frame, 85, 96));
  const stampVisible = frame >= 71 && frame <= 96;
  const stampY = lerp(2.8, 0.14, stampDown) + stampUp * 3.2;

  // "平均水平" badge on OMNI front (Scene 9: 846-932)
  const avgIn = easeOutBack(progress(frame, 846, 864));
  const avgOut = easeInOutCubic(progress(frame, 922, 936));
  const avgScale = avgIn * (1 - avgOut);

  // Red "≠" symbol between OMNI and Pop-up Book (Scene 9: 874-932)
  const neqIn = easeOutBack(progress(frame, 874, 892));
  const neqOut = easeInOutCubic(progress(frame, 922, 936));
  const neqScale = neqIn * (1 - neqOut);

  // Scene 11 burst eject progress when book opens at 1074
  const burstT = easeOutCubic(progress(frame, 1072, 1106));

  return (
    <group>
      {/* OMNI Machine Group at x = -6.0 */}
      <group position={[-6.0, 0, 0]}>
        <group position={[shakeX, shakeY, 0]}>
          {/* Main machine body */}
          <mesh
            position={[0, 0.88, 0]}
            material={boxMaterials}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[2.5, 1.76, 1.5]} />
          </mesh>

          {/* Right side brass crank & red handle */}
          <group position={[1.25, 0.72, 0]} rotation={[crankAngle, 0, 0]}>
            <mesh position={[0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 0.34, 16]} />
              <meshStandardMaterial color="#b88b28" metalness={0.55} roughness={0.35} />
            </mesh>
            <mesh position={[0.31, 0.22, 0]} castShadow>
              <boxGeometry args={[0.07, 0.48, 0.08]} />
              <meshStandardMaterial color="#b88b28" metalness={0.55} roughness={0.35} />
            </mesh>
            <mesh position={[0.45, 0.44, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.065, 0.065, 0.28, 16]} />
              <meshStandardMaterial color="#b93824" roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* Prompt card flying into top slot */}
        {cardVisible && (
          <mesh
            position={cardPos}
            rotation={[cardRotX, cardRotY, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.65, 1.02, 0.025]} />
            <meshStandardMaterial map={promptTex} roughness={0.78} />
          </mesh>
        )}

        {/* Single generic output card with red X stamp */}
        {outVisible && (
          <mesh
            position={[0, 0.025, lerp(0.55, 1.48, outSlide)]}
            rotation={[-Math.PI / 2, 0, 0.06]}
            castShadow
            receiveShadow
          >
            <planeGeometry args={[1.38, 0.92]} />
            <meshStandardMaterial
              map={isStamped ? stampedCardTex : plainCardTex}
              roughness={0.82}
            />
          </mesh>
        )}

        {/* Wooden stamp */}
        {stampVisible && (
          <group position={[0.25, stampY, 1.52]}>
            {/* Base block */}
            <mesh position={[0, 0.08, 0]} castShadow>
              <boxGeometry args={[0.56, 0.16, 0.56]} />
              <meshStandardMaterial color="#b56c2a" roughness={0.62} />
            </mesh>
            {/* Red rubber pad */}
            <mesh position={[0, -0.01, 0]}>
              <boxGeometry args={[0.54, 0.03, 0.54]} />
              <meshStandardMaterial color="#9e2a1c" roughness={0.8} />
            </mesh>
            {/* Neck */}
            <mesh position={[0, 0.36, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 0.44, 20]} />
              <meshStandardMaterial color="#b56c2a" roughness={0.62} />
            </mesh>
            {/* Round knob */}
            <mesh position={[0, 0.64, 0]} castShadow>
              <sphereGeometry args={[0.17, 20, 20]} />
              <meshStandardMaterial color="#c47832" roughness={0.55} />
            </mesh>
          </group>
        )}

        {/* "平均水平" hanging badge (Scene 9) */}
        {avgScale > 0.01 && (
          <mesh
            position={[0, 0.56, 0.88]}
            rotation={[-0.12, 0, 0.02]}
            scale={[avgScale, avgScale, avgScale]}
            castShadow
          >
            <boxGeometry args={[1.95, 0.82, 0.04]} />
            <meshStandardMaterial map={avgTex} roughness={0.78} />
          </mesh>
        )}
      </group>

      {/* Center Red "≠" Cutout Sign (Scene 9) */}
      {neqScale > 0.01 && (
        <mesh
          position={[-2.45, 0.72 * neqScale, 0.95]}
          rotation={[-0.14, 0.06, 0]}
          scale={[neqScale, neqScale, neqScale]}
          castShadow
        >
          <planeGeometry args={[1.38, 1.38]} />
          <meshStandardMaterial
            map={notEqualTex}
            transparent
            alphaTest={0.2}
            roughness={0.72}
          />
        </mesh>
      )}

      {/* Scene 10-11: Flood of generic output papers */}
      {frame >= 926 &&
        particles.map((p) => {
          const t = clamp01((frame - p.startFrame) / p.duration);
          if (t <= 0) return null;
          const et = easeOutCubic(t);

          let x = lerp(-5.6, p.endX, et);
          let y = lerp(0.45, p.endY, et) + Math.sin(t * Math.PI) * p.arcHeight;
          let z = lerp(0.85, p.endZ, et);
          let rotX = lerp(-Math.PI * 0.2, -Math.PI / 2, et) + (1 - t) * Math.sin(p.id * 3) * 1.6;
          let rotY = lerp(0, p.endRotY, et);
          let rotZ = (1 - t) * Math.cos(p.id * 2.1) * 1.2;

          // When the book bursts open in Scene 11, papers on top of the book are flung sideways!
          if (p.onBook && burstT > 0) {
            x += p.ejectSide * (2.6 + (p.id % 5) * 0.42) * burstT;
            y = p.endY + Math.sin(burstT * Math.PI) * 1.45 - burstT * (p.endY - 0.03);
            z += ((p.id % 3) - 1) * 0.65 * burstT;
            rotZ += p.ejectSide * 0.9 * burstT;
          }

          return (
            <mesh
              key={p.id}
              position={[x, Math.max(0.02, y), z]}
              rotation={[rotX, rotY, rotZ]}
              castShadow
              receiveShadow
            >
              <planeGeometry args={[0.92, 0.62]} />
              <meshStandardMaterial
                map={plainCardTex}
                side={THREE.DoubleSide}
                roughness={0.84}
              />
            </mesh>
          );
        })}
    </group>
  );
};
