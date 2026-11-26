import React, { useMemo } from 'react';
import { getWoodTexture } from '../textures';

export const DeskAndLights: React.FC = () => {
  const woodTex = useMemo(() => getWoodTexture(), []);

  return (
    <>
      <color attach="background" args={['#1d1007']} />
      <fog attach="fog" args={['#1d1007', 12, 26]} />

      {/* Warm studio ambient & hemisphere fill */}
      <ambientLight intensity={0.48} color="#ffebd2" />
      <hemisphereLight args={['#ffe3bc', '#2a1508', 0.42]} />

      {/* Key directional light from upper-left casting soft paper-craft shadows */}
      <directionalLight
        position={[-7, 11, 6.5]}
        intensity={1.75}
        color="#ffdfb4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-bias={-0.0005}
      />

      {/* Subtle warm rim/fill from right */}
      <pointLight position={[6.5, 5.5, 5]} intensity={14} distance={20} color="#ffd8a6" />

      {/* Wooden desk surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 28]} />
        <meshStandardMaterial map={woodTex} roughness={0.82} metalness={0.04} />
      </mesh>
    </>
  );
};
