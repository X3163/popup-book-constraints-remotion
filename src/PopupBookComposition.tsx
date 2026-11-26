import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { DeskAndLights } from './components/DeskAndLights';
import { CameraRig } from './components/CameraRig';
import { OmniMachine } from './components/OmniMachine';
import { PopupBook } from './components/PopupBook';
import { SubtitleOverlay } from './components/SubtitleOverlay';

export const PopupBookComposition: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#1d1007' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 36, near: 0.1, far: 100, position: [-6.0, 3.6, 5.1] }}
      >
        <DeskAndLights />
        <CameraRig />
        <OmniMachine />
        <PopupBook />
      </ThreeCanvas>
      <SubtitleOverlay />
    </AbsoluteFill>
  );
};
