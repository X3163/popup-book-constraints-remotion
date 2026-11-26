import React from 'react';
import { Composition } from 'remotion';
import { PopupBookComposition } from './PopupBookComposition';
import { FPS, TOTAL_FRAMES } from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PopupBookConstraints"
      component={PopupBookComposition}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
