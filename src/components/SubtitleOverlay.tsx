import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SUBTITLES, clamp01 } from '../timeline';

export const SubtitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();

  const current = SUBTITLES.find((s) => frame >= s.start && frame <= s.end);

  let opacity = 0;
  let translateY = 6;
  if (current) {
    const fadeIn = clamp01((frame - current.start) / 6);
    const fadeOut = clamp01((current.end - frame) / 6);
    opacity = Math.min(fadeIn, fadeOut);
    translateY = (1 - fadeIn) * 6;
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 46,
      }}
    >
      {/* Subtle warm stage vignette matching reference video */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 42%, rgba(16,8,2,0.52) 100%)',
        }}
      />

      {current && (
        <div
          style={{
            position: 'relative',
            opacity,
            transform: `translateY(${translateY}px)`,
            padding: '13px 40px 14px 40px',
            backgroundColor: '#f4efe3',
            color: '#1b1612',
            fontFamily:
              '"Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", "Songti SC", Georgia, serif',
            fontSize: 42,
            fontWeight: 900,
            letterSpacing: '0.04em',
            lineHeight: 1.2,
            clipPath:
              'polygon(1.2% 4%, 49% 0%, 98.8% 3%, 100% 52%, 98.5% 97%, 50% 100%, 1.5% 98%, 0% 48%)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
            whiteSpace: 'nowrap',
          }}
        >
          {current.text}
        </div>
      )}
    </div>
  );
};
