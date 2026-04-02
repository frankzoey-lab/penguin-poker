'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CreatureType } from '@/game/types';
import { useCardTexture, useBackTexture } from './useCardTextures';

interface Card3DProps {
  creature: CreatureType;
  faceDown?: boolean;
  selected?: boolean;
  onClick?: () => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

const CARD_W = 0.4;
const CARD_H = 0.56;
const CARD_D = 0.012;

export default function Card3D({
  creature,
  faceDown = false,
  selected = false,
  onClick,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: Card3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const frontTex = useCardTexture(creature);
  const backTex = useBackTexture();

  const targetY = selected ? 0.3 : hovered && onClick ? 0.2 : 0;
  const targetZ = selected ? -0.3 : hovered && onClick ? -0.2 : 0;
  const targetScale = hovered && onClick ? 1.15 : 1;
  const currentY = useRef(0);
  const currentZ = useRef(0);
  const currentScale = useRef(1);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const lerp = Math.min(delta * 12, 1);
    currentY.current += (targetY - currentY.current) * lerp;
    currentZ.current += (targetZ - currentZ.current) * lerp;
    currentScale.current += (targetScale - currentScale.current) * lerp;
    groupRef.current.position.y = position[1] + currentY.current;
    groupRef.current.position.z = position[2] + currentZ.current;
    groupRef.current.scale.setScalar(currentScale.current);
  });

  const clickable = !!onClick;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onClick={onClick ? (e) => { e.stopPropagation(); onClick(); } : undefined}
      onPointerEnter={clickable ? (e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; } : undefined}
      onPointerLeave={clickable ? () => { setHovered(false); document.body.style.cursor = 'auto'; } : undefined}
    >
      {/* 카드 본체 — 양면 렌더링을 위해 box 사용 */}
      <mesh castShadow>
        <boxGeometry args={[CARD_W, CARD_H, CARD_D]} />
        <meshStandardMaterial
          attach="material-0"
          color="#e8e0d0"
        />
        <meshStandardMaterial
          attach="material-1"
          color="#e8e0d0"
        />
        <meshStandardMaterial
          attach="material-2"
          color="#e8e0d0"
        />
        <meshStandardMaterial
          attach="material-3"
          color="#e8e0d0"
        />
        {/* +Z 면: 앞면 */}
        <meshStandardMaterial
          attach="material-4"
          map={faceDown ? backTex : frontTex}
          emissive={selected ? '#e94560' : hovered && clickable ? '#4488ff' : '#000000'}
          emissiveIntensity={selected ? 0.5 : hovered ? 0.3 : 0}
        />
        {/* -Z 면: 뒷면 */}
        <meshStandardMaterial
          attach="material-5"
          map={backTex}
        />
      </mesh>

      {/* 선택 시 글로우 테두리 */}
      {selected && (
        <mesh>
          <boxGeometry args={[CARD_W + 0.04, CARD_H + 0.04, CARD_D + 0.002]} />
          <meshBasicMaterial color="#e94560" transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
}
