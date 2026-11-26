import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame } from 'remotion';
import { easeInOutCubic, lerp, progress } from '../timeline';

interface CamKeyframe {
  frame: number;
  pos: [number, number, number];
  target: [number, number, number];
}

const KEYFRAMES: CamKeyframe[] = [
  // Scene 1: Focus on OMNI machine with slight right-side angle showing gauge & crank
  { frame: 0, pos: [-4.9, 3.65, 5.85], target: [-6.0, 0.78, 0.1] },
  { frame: 96, pos: [-4.9, 3.65, 5.85], target: [-6.0, 0.78, 0.1] },

  // Scene 2: Pan right to open blank book & dialogue (wide enough for all 5 bubbles)
  { frame: 120, pos: [2.6, 4.65, 6.9], target: [2.6, 0.32, 0.15] },
  { frame: 252, pos: [2.6, 4.65, 6.9], target: [2.6, 0.32, 0.15] },

  // Scene 3-4: Slight tilt & settle for book opening + world backdrop
  { frame: 282, pos: [2.6, 3.45, 6.1], target: [2.6, 0.86, 0.08] },
  { frame: 465, pos: [2.6, 3.45, 6.1], target: [2.6, 0.86, 0.08] },

  // Scene 5-7: Push in closer to admire the 4 accordion film panels & props
  { frame: 500, pos: [2.6, 2.95, 5.3], target: [2.6, 0.86, 0.25] },
  { frame: 668, pos: [2.6, 2.95, 5.3], target: [2.6, 0.86, 0.25] },

  // Scene 8: Pull back slightly for gramophone + 5 checkmarks
  { frame: 692, pos: [2.6, 3.4, 6.0], target: [2.6, 0.86, 0.12] },
  { frame: 775, pos: [2.6, 3.4, 6.0], target: [2.6, 0.86, 0.12] },

  // Scene 9-10: Pull way back & pan left to compare OMNI != Pop-up Book cleanly
  { frame: 816, pos: [-1.7, 4.75, 10.3], target: [-1.7, 0.78, 0.15] },
  { frame: 998, pos: [-1.7, 4.75, 10.3], target: [-1.7, 0.78, 0.15] },

  // Scene 11: Push back into the book bursting through the generic papers
  { frame: 1038, pos: [2.6, 3.45, 6.05], target: [2.6, 0.88, 0.14] },
  { frame: 1146, pos: [2.6, 3.45, 6.05], target: [2.6, 0.88, 0.14] },
];

export const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  useEffect(() => {
    let idx = 0;
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (frame >= KEYFRAMES[i].frame) idx = i;
    }
    const k0 = KEYFRAMES[idx];
    const k1 = KEYFRAMES[Math.min(idx + 1, KEYFRAMES.length - 1)];
    const t = easeInOutCubic(progress(frame, k0.frame, k1.frame));

    const px = lerp(k0.pos[0], k1.pos[0], t);
    const py = lerp(k0.pos[1], k1.pos[1], t);
    const pz = lerp(k0.pos[2], k1.pos[2], t);

    const tx = lerp(k0.target[0], k1.target[0], t);
    const ty = lerp(k0.target[1], k1.target[1], t);
    const tz = lerp(k0.target[2], k1.target[2], t);

    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
  }, [frame, camera]);

  return null;
};
