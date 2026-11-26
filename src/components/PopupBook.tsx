import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import {
  getBackdropTexture,
  getBookCoverTexture,
  getBubbleTexture,
  getDimensionTabTexture,
  getFilmPanelTexture,
  getGirlCutoutTexture,
  getGrassStripTexture,
  getLighthouseBeamTexture,
  getMoonTexture,
  getPropCutoutTexture,
  getRoleCardTexture,
  getStyleTagTexture,
} from '../textures';
import {
  DIMENSIONS,
  SHOTS,
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  progress,
} from '../timeline';

export const PopupBook: React.FC = () => {
  const frame = useCurrentFrame();

  // Memoized textures
  const meTex = useMemo(() => getRoleCardTexture('me'), []);
  const geminiTex = useMemo(() => getRoleCardTexture('gemini'), []);
  const coverTex = useMemo(() => getBookCoverTexture(), []);
  const backdropTex = useMemo(() => getBackdropTexture(), []);
  const moonTex = useMemo(() => getMoonTexture(), []);
  const beamTex = useMemo(() => getLighthouseBeamTexture(), []);
  const grassTex = useMemo(() => getGrassStripTexture(), []);
  const girlTex = useMemo(() => getGirlCutoutTexture(), []);

  const bubbleTextures = useMemo(
    () => [
      getBubbleTexture(DIMENSIONS[0], 'left'),
      getBubbleTexture(DIMENSIONS[1], 'right'),
      getBubbleTexture(DIMENSIONS[2], 'left'),
      getBubbleTexture(DIMENSIONS[3], 'right'),
      getBubbleTexture(DIMENSIONS[4], 'left'),
    ],
    []
  );

  const dimRawTextures = useMemo(
    () => DIMENSIONS.map((d) => getDimensionTabTexture(d, false)),
    []
  );
  const dimCheckedTextures = useMemo(
    () => DIMENSIONS.map((d) => getDimensionTabTexture(d, true)),
    []
  );

  const filmBlank = useMemo(() => SHOTS.map((s) => getFilmPanelTexture(s, 'blank')), []);
  const filmSketch = useMemo(() => SHOTS.map((s) => getFilmPanelTexture(s, 'sketch')), []);
  const filmStyled = useMemo(() => SHOTS.map((s) => getFilmPanelTexture(s, 'styled')), []);
  const styleTags = useMemo(() => SHOTS.map((s) => getStyleTagTexture(s.styleTag)), []);

  const propTextures = useMemo(
    () => [
      getPropCutoutTexture('train'),
      getPropCutoutTexture('rocket'),
      getPropCutoutTexture('computer'),
      getPropCutoutTexture('drone'),
    ],
    []
  );

  // --- BOOK COVER HINGE ANGLE ---
  // Back hinge is at z = -1.05, front edge is at z = +1.05 (book depth = 2.1, width = 5.1)
  // In Scene 2 (before f219): book lies flat open (upper half at z = -1.05..-3.15, angle = 0)
  // At f219..246: cover folds down from flat open (Math.PI) to closed (0)
  // At f276..302: cover opens up from closed (0) to vertical 90 deg (Math.PI / 2)
  // At f928..950: cover closes back down to 0 (flat closed)
  // At f1072..1098: cover bursts back open to vertical 90 deg (Math.PI / 2)
  let coverAngle = Math.PI; // flat open initially
  if (frame < 219) {
    coverAngle = Math.PI;
  } else if (frame < 276) {
    coverAngle = lerp(Math.PI, 0, easeInOutCubic(progress(frame, 219, 248)));
  } else if (frame < 928) {
    coverAngle = lerp(0, Math.PI / 2, easeOutBack(progress(frame, 276, 304), 1.1));
  } else if (frame < 1072) {
    coverAngle = lerp(Math.PI / 2, 0, easeInOutCubic(progress(frame, 928, 952)));
  } else {
    coverAngle = lerp(0, Math.PI / 2, easeOutBack(progress(frame, 1072, 1100), 1.25));
  }

  // Master pop-up scale: active when book is open (Scene 3-9 and Scene 11)
  const bookOpenFactor = clamp01((coverAngle - 0.12) / (Math.PI / 2 - 0.12));
  const isFinale = frame >= 1070;

  // Role cards ("我" & "✦Gemini") visible in Scene 2 (105..268)
  const roleIn = easeOutBack(progress(frame, 108, 126));
  const roleOut = easeInOutCubic(progress(frame, 250, 268));
  const roleScale = roleIn * (1 - roleOut);

  // Colored inner pages sliding in before cover closes (204..226)
  const colorPagesProgress = easeOutCubic(progress(frame, 202, 224));
  const showColorPages = frame >= 202 && frame < 278;

  // World backdrop reveal (Scene 4: 354..382, and instant with book open in Finale)
  const worldReveal = isFinale
    ? bookOpenFactor
    : easeOutCubic(progress(frame, 354, 384)) * bookOpenFactor;

  // Girl pop-up (Scene 4: 382..404) & move right for accordion (Scene 5: 428..456)
  const girlPop = isFinale
    ? bookOpenFactor
    : easeOutBack(progress(frame, 382, 404)) * bookOpenFactor;
  const girlSlide = isFinale ? 1 : easeInOutCubic(progress(frame, 428, 458));
  const girlX = lerp(0.55, 2.18, girlSlide);
  const girlZ = lerp(0.18, 0.56, girlSlide);

  // Lighthouse rotating beam
  const beamAngle = Math.sin(frame * 0.045) * 0.72;

  // Accordion 4 film panels unfold (Scene 5: 428..466)
  const accordionOpen = isFinale
    ? bookOpenFactor
    : easeOutCubic(progress(frame, 428, 466)) * bookOpenFactor;

  // Gramophone & Waveform (Scene 8: 682..704)
  const gramophonePop = isFinale
    ? bookOpenFactor
    : easeOutBack(progress(frame, 682, 704)) * bookOpenFactor;

  // Red play triangle on cliff (Scene 8: 702+)
  const playTriPop = isFinale
    ? bookOpenFactor
    : easeOutBack(progress(frame, 702, 718)) * bookOpenFactor;

  return (
    <group position={[2.6, 0, 0]}>
      {/* --- LEFT & RIGHT DIALOGUE ROLE CARDS (Scene 2) --- */}
      {roleScale > 0.01 && (
        <>
          <mesh
            position={[-3.35, 0.36 * roleScale, 0.75]}
            rotation={[-0.22, 0.22, 0]}
            scale={[roleScale, roleScale, roleScale]}
            castShadow
          >
            <boxGeometry args={[1.02, 0.68, 0.03]} />
            <meshStandardMaterial map={meTex} roughness={0.78} />
          </mesh>
          <mesh
            position={[3.35, 0.36 * roleScale, 0.75]}
            rotation={[-0.22, -0.22, 0]}
            scale={[roleScale, roleScale, roleScale]}
            castShadow
          >
            <boxGeometry args={[1.02, 0.68, 0.03]} />
            <meshStandardMaterial map={geminiTex} roughness={0.78} />
          </mesh>
        </>
      )}

      {/* --- 5 DIALOGUE SPEECH BUBBLES (Scene 2: 128..216) --- */}
      {frame >= 126 &&
        frame <= 220 &&
        DIMENSIONS.map((dim, idx) => {
          const isLeft = idx % 2 === 0;
          const stackLevel = Math.floor(idx / 2);
          const popStart = 128 + idx * 11;
          const flyStart = 186 + idx * 5;

          const popT = easeOutBack(progress(frame, popStart, popStart + 12));
          const flyT = easeInOutCubic(progress(frame, flyStart, flyStart + 18));
          if (popT <= 0.01 || flyT >= 0.99) return null;

          const startX = isLeft ? -3.15 - stackLevel * 0.15 : 3.15 + stackLevel * 0.15;
          const startY = 0.92 + stackLevel * 0.68;
          const startZ = 0.35 - stackLevel * 0.25;

          const x = lerp(startX, 0, flyT);
          const y = lerp(startY, 0.15, flyT) + Math.sin(flyT * Math.PI) * 1.15;
          const z = lerp(startZ, -0.95, flyT);
          const s = popT * (1 - flyT * 0.78);

          return (
            <mesh
              key={dim.id}
              position={[x, y, z]}
              rotation={[-0.18, isLeft ? 0.15 : -0.15, 0]}
              scale={[s, s, s]}
              castShadow
            >
              <planeGeometry args={[1.15, 0.9]} />
              <meshStandardMaterial
                map={bubbleTextures[idx]}
                transparent
                alphaTest={0.25}
                side={THREE.DoubleSide}
                roughness={0.7}
              />
            </mesh>
          );
        })}

      {/* --- BOOK BASE (BOTTOM HALF) --- */}
      {/* Navy outer board */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.3, 0.08, 2.3]} />
        <meshStandardMaterial color="#0c2f44" roughness={0.72} />
      </mesh>
      {/* Cream inner base page */}
      <mesh position={[0, 0.085, 0]} receiveShadow>
        <boxGeometry args={[5.06, 0.02, 2.08]} />
        <meshStandardMaterial color="#efe6d4" roughness={0.85} />
      </mesh>

      {/* Colored pages sliding in during Scene 2 */}
      {showColorPages &&
        DIMENSIONS.map((dim, idx) => (
          <mesh
            key={`page-${dim.id}`}
            position={[0, 0.098 + idx * 0.008, lerp(-0.5, 0, colorPagesProgress)]}
            scale={[1, 1, Math.max(0.01, colorPagesProgress)]}
          >
            <boxGeometry args={[4.95 - idx * 0.03, 0.007, 1.98 - idx * 0.03]} />
            <meshStandardMaterial color={dim.color} roughness={0.8} />
          </mesh>
        ))}

      {/* 5 Colored Bookmark Strips sticking out from front edge */}
      {frame >= 225 &&
        DIMENSIONS.map((dim, idx) => {
          const bx = -1.9 + idx * 0.95;
          return (
            <mesh key={`bm-${dim.id}`} position={[bx, 0.055, 1.24]} castShadow>
              <boxGeometry args={[0.36, 0.02, 0.28]} />
              <meshStandardMaterial color={dim.color} roughness={0.75} />
            </mesh>
          );
        })}

      {/* --- HINGED TOP COVER / BACK WALL --- */}
      <group position={[0, 0.08, -1.05]} rotation={[-coverAngle, 0, 0]}>
        {/* Outer navy cover board with gold title on top face */}
        <mesh position={[0, 0.04, 1.05]} castShadow receiveShadow>
          <boxGeometry args={[5.3, 0.07, 2.3]} />
          <meshStandardMaterial color="#0c2f44" roughness={0.7} />
        </mesh>
        {/* Gold embossed cover artwork on outer top face */}
        <mesh
          position={[0, 0.078, 1.05]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[5.22, 2.22]} />
          <meshStandardMaterial map={coverTex} roughness={0.62} />
        </mesh>
        {/* Cream inner top page (visible when book opens to 90 deg) */}
        <mesh
          position={[0, 0.002, 1.05]}
          rotation={[Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[5.06, 2.08]} />
          <meshStandardMaterial color="#efe6d4" roughness={0.86} />
        </mesh>
      </group>

      {/* --- WORLD BACKDROP POP-UP (Scene 4+) --- */}
      {worldReveal > 0.01 && (
        <group position={[0, 0.09, -0.96]} scale={[1, worldReveal, 1]}>
          {/* Main seaside night backdrop */}
          <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
            <planeGeometry args={[5.04, 2.16]} />
            <meshStandardMaterial map={backdropTex} roughness={0.8} />
          </mesh>

          {/* Pop-out 3D Moon disc slightly in front of sky */}
          <mesh position={[-0.78, 1.62, 0.09]} castShadow>
            <planeGeometry args={[0.88, 0.88]} />
            <meshStandardMaterial
              map={moonTex}
              transparent
              alphaTest={0.2}
              roughness={0.78}
            />
          </mesh>

          {/* Soft Cone Lighthouse Beam sweeping left and right */}
          <group position={[1.84, 1.76, 0.07]}>
            <mesh
              position={[Math.sin(beamAngle) >= 0 ? 0.68 : -0.68, 0, 0.02]}
              rotation={[0, Math.sin(beamAngle) >= 0 ? 0 : Math.PI, 0]}
              scale={[Math.max(0.25, Math.abs(Math.sin(beamAngle)) * 1.15), 1, 1]}
            >
              <planeGeometry args={[1.36, 0.56]} />
              <meshBasicMaterial
                map={beamTex}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>

          {/* Red Play Triangle on Cliff (Scene 8+) */}
          {playTriPop > 0.01 && (
            <mesh
              position={[1.76, 0.92, 0.08]}
              rotation={[0, 0, -Math.PI / 2]}
              scale={[playTriPop, playTriPop, playTriPop]}
            >
              <coneGeometry args={[0.13, 0.28, 3]} />
              <meshStandardMaterial color="#d93824" roughness={0.55} />
            </mesh>
          )}

          {/* Foreground Grass Coast Strip */}
          <mesh position={[0, 0.16, 0.16]} castShadow receiveShadow>
            <planeGeometry args={[4.98, 0.34]} />
            <meshStandardMaterial map={grassTex} roughness={0.84} />
          </mesh>
        </group>
      )}

      {/* --- YELLOW RAINCOAT GIRL CUTOUT (Scene 4+) --- */}
      {girlPop > 0.01 && (
        <mesh
          position={[girlX, 0.09 + 0.48 * girlPop, girlZ]}
          scale={[girlPop, girlPop, girlPop]}
          castShadow
        >
          <planeGeometry args={[0.72, 0.98]} />
          <meshStandardMaterial
            map={girlTex}
            transparent
            alphaTest={0.2}
            side={THREE.DoubleSide}
            roughness={0.75}
          />
        </mesh>
      )}

      {/* --- 4-PANEL ACCORDION FILM STRIP (Scene 5+) --- */}
      {accordionOpen > 0.01 && (
        <group position={[-0.18, 0.09, -0.18]}>
          {SHOTS.map((shot, idx) => {
            const panelW = 1.04;
            const panelH = 1.12;
            const xCenter = -1.62 + idx * (panelW * 1.01) * accordionOpen;
            // Subtle Z-fold zigzag angles
            const zigAngle = (idx % 2 === 0 ? 0.13 : -0.13) * accordionOpen + (1 - accordionOpen) * 1.15;
            const zOffset = (idx % 2 === 0 ? 0.05 : -0.05) * accordionOpen;

            // Stage transitions: blank -> sketch (Scene 6) -> styled (Scene 7)
            const sketchFrame = 486 + idx * 17;
            const styleFrame = 592 + idx * 17;
            const isStyled = isFinale || frame >= styleFrame;
            const isSketch = !isStyled && frame >= sketchFrame;

            const panelTex = isStyled
              ? filmStyled[idx]
              : isSketch
              ? filmSketch[idx]
              : filmBlank[idx];

            // Blue style tag above panel
            const tagPop = isFinale
              ? bookOpenFactor
              : easeOutBack(progress(frame, styleFrame, styleFrame + 14)) * bookOpenFactor;

            // Era prop cutout in front of panel
            const propPop = isFinale
              ? bookOpenFactor
              : easeOutBack(progress(frame, sketchFrame + 4, sketchFrame + 18)) * bookOpenFactor;

            return (
              <group key={shot.key} position={[xCenter, 0, zOffset]}>
                {/* Film panel */}
                <group rotation={[0, zigAngle, 0]} scale={[accordionOpen, accordionOpen, 1]}>
                  <mesh position={[0, panelH / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[panelW, panelH, 0.025]} />
                    <meshStandardMaterial map={panelTex} roughness={0.78} />
                  </mesh>

                  {/* Top blue style tag */}
                  {tagPop > 0.01 && (
                    <mesh
                      position={[0, panelH + 0.14 * tagPop, 0.02]}
                      scale={[tagPop, tagPop, tagPop]}
                      castShadow
                    >
                      <boxGeometry args={[0.58, 0.22, 0.025]} />
                      <meshStandardMaterial map={styleTags[idx]} roughness={0.68} />
                    </mesh>
                  )}
                </group>

                {/* Era Cutout Prop standing in front */}
                {propPop > 0.01 && (
                  <mesh
                    position={[0, 0.34 * propPop, 0.42]}
                    scale={[propPop, propPop, propPop]}
                    castShadow
                  >
                    <planeGeometry args={[0.78, 0.68]} />
                    <meshStandardMaterial
                      map={propTextures[idx]}
                      transparent
                      alphaTest={0.2}
                      side={THREE.DoubleSide}
                      roughness={0.75}
                    />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* --- VINTAGE PURPLE GRAMOPHONE & LIVE WAVEFORM (Scene 8+) --- */}
      {gramophonePop > 0.01 && (
        <group
          position={[-2.18, 0.09, 0.48]}
          scale={[gramophonePop, gramophonePop, gramophonePop]}
        >
          {/* Wooden base */}
          <mesh position={[0, 0.1, 0]} castShadow>
            <boxGeometry args={[0.42, 0.2, 0.42]} />
            <meshStandardMaterial color="#6e4422" roughness={0.7} />
          </mesh>
          {/* Brass stem */}
          <mesh position={[-0.08, 0.28, -0.05]} rotation={[0, 0, -0.35]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.28, 12]} />
            <meshStandardMaterial color="#b98a2c" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Purple horn */}
          <mesh position={[0.06, 0.48, 0.04]} rotation={[0.25, 0.35, -0.82]} castShadow>
            <coneGeometry args={[0.26, 0.46, 20, 1, true]} />
            <meshStandardMaterial
              color="#6d2362"
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>

          {/* Animated floating purple-white audio waveform bars */}
          <group position={[0.04, 0.78, 0.14]}>
            {Array.from({ length: 13 }).map((_, i) => {
              const barH =
                0.08 +
                Math.abs(Math.sin(frame * 0.24 + i * 0.85)) *
                  (i === 6 || i === 5 || i === 7 ? 0.26 : 0.17);
              return (
                <mesh key={i} position={[(i - 6) * 0.065, 0, 0]}>
                  <boxGeometry args={[0.036, barH, 0.02]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? '#f3ece0' : '#943c88'}
                    emissive={i % 2 === 0 ? '#4d2b45' : '#3a1034'}
                    roughness={0.5}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      )}

      {/* --- 5 CONSTRAINT DIMENSION TABS IN FRONT OF BOOK --- */}
      {DIMENSIONS.map((dim, idx) => {
        // Scene 3 pop-up (300..336), hide during Scene 10 closed book (935..1005), pop back in Scene 11 (1008..1056)
        let tabPop = 0;
        if (frame < 930) {
          tabPop = easeOutBack(progress(frame, 300 + idx * 7, 314 + idx * 7));
        } else if (frame < 1006) {
          tabPop = 1 - easeInOutCubic(progress(frame, 930, 948));
        } else {
          tabPop = easeOutBack(progress(frame, 1008 + idx * 9, 1022 + idx * 9));
        }
        if (tabPop <= 0.01) return null;

        const checked = frame >= 732 + idx * 8;
        const fanAngle = (idx - 2) * -0.14;
        const x = -2.35 + idx * 1.18;
        const z = 1.38 + Math.abs(idx - 2) * 0.04;

        return (
          <group
            key={`tab-${dim.id}`}
            position={[x, 0.26 * tabPop, z]}
            rotation={[-0.28, fanAngle, 0]}
            scale={[tabPop, tabPop, tabPop]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.04, 0.46, 0.03]} />
              <meshStandardMaterial
                map={checked ? dimCheckedTextures[idx] : dimRawTextures[idx]}
                roughness={0.78}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
