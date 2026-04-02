'use client';

import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ClientPlayer, CREATURE_TYPES, CREATURE_EMOJIS, CREATURE_LABELS, CreatureType, MAX_SAME_TO_LOSE } from '@/game/types';

interface PlayerSeat3DProps {
  player: ClientPlayer;
  position: [number, number, number];
  rotation: number;
  color: string;
  isActive: boolean;
  isTarget: boolean;
  isSelected: boolean;  // 내가 선택한 상대
  isMe: boolean;
  onClick?: () => void;
}

function buildFaceUpSummary(faceUp: { creature: CreatureType }[]) {
  const counts: Partial<Record<CreatureType, number>> = {};
  for (const c of faceUp) counts[c.creature] = (counts[c.creature] || 0) + 1;
  return CREATURE_TYPES
    .filter((t) => (counts[t] ?? 0) > 0)
    .map((t) => ({ creature: t, count: counts[t]!, danger: counts[t]! >= MAX_SAME_TO_LOSE - 1 }));
}

export default function PlayerSeat3D({
  player,
  position,
  rotation,
  color,
  isActive,
  isTarget,
  isSelected,
  isMe,
  onClick,
}: PlayerSeat3DProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
  const clickable = !!onClick;

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    if (isSelected) {
      // 선택된 상대는 빠른 펄스
      const pulse = 0.7 + Math.sin(clock.elapsedTime * 5) * 0.3;
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    } else if (clickable) {
      const pulse = 0.5 + Math.sin(clock.elapsedTime * 3) * 0.3;
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = hovered ? 0.9 : pulse;
    }
  });

  const ringColor = isSelected
    ? '#ff6600'
    : isTarget
    ? '#e94560'
    : isActive
    ? '#fbbf24'
    : clickable
    ? (hovered ? '#88bbff' : '#4488ff')
    : 'transparent';
  const showRing = isActive || isTarget || clickable || isSelected;
  const faceUpSummary = buildFaceUpSummary(player.faceUp);

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* 좌석 바닥 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.5, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.15} side={THREE.DoubleSide} />
      </mesh>

      {/* 하이라이트 링 */}
      {showRing && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.5, 0.65, 32]} />
          <meshBasicMaterial color={ringColor} transparent opacity={isTarget ? 0.8 : isActive ? 0.5 : 0.5} />
        </mesh>
      )}

      {/* 클릭 + 호버 영역 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
        onClick={onClick ? (e) => { e.stopPropagation(); onClick(); } : undefined}
        onPointerEnter={() => { setHovered(true); if (clickable) document.body.style.cursor = 'pointer'; }}
        onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <circleGeometry args={[0.65, 32]} />
        <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* 이름 + 핸드 카운트 */}
      <Html
        position={[0, 0.15, 0.55]}
        center
        distanceFactor={5}
        zIndexRange={[40, 0]}
        style={{ pointerEvents: 'none', whiteSpace: 'nowrap' }}
      >
        <div style={{
          color,
          fontWeight: 'bold',
          fontSize: '18px',
          textShadow: '0 2px 6px rgba(0,0,0,0.9)',
          background: isSelected ? 'rgba(255,102,0,0.4)' : isTarget ? 'rgba(233,69,96,0.3)' : isActive ? 'rgba(251,191,36,0.2)' : 'rgba(0,0,0,0.6)',
          padding: '4px 14px',
          borderRadius: '10px',
          border: isSelected ? '2px solid #ff6600' : isTarget ? '2px solid #e94560' : isActive ? '2px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)',
          textAlign: 'center',
        }}>
          {isSelected && <span style={{ color: '#ff6600', marginRight: '4px' }}>✓</span>}
          {player.name}{isMe ? ' (나)' : ''}
          <span style={{ color: '#ccc', fontSize: '15px', marginLeft: '8px' }}>🃏{player.handCount}</span>
        </div>
      </Html>

      {/* 깔린 카드 요약 (항상 보임) */}
      {faceUpSummary.length > 0 && (
        <Html
          position={[0, 0.15, -0.3]}
          center
          distanceFactor={5}
          zIndexRange={[40, 0]}
          style={{ pointerEvents: 'none', whiteSpace: 'nowrap' }}
        >
          <div style={{
            display: 'flex',
            gap: '4px',
            background: 'rgba(0,0,0,0.6)',
            padding: '3px 8px',
            borderRadius: '6px',
            fontSize: '12px',
          }}>
            {faceUpSummary.map(({ creature, count, danger }) => (
              <span key={creature} style={{ color: danger ? '#e94560' : '#ddd' }}>
                {CREATURE_EMOJIS[creature]}×{count}
              </span>
            ))}
          </div>
        </Html>
      )}

      {/* 호버 시 상세 팝업 (전체 카드 목록) */}
      {hovered && faceUpSummary.length > 0 && (
        <Html
          position={[0, 0.5, 0]}
          center
          zIndexRange={[45, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div style={{
            background: 'rgba(0,0,0,0.85)',
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.15)',
            minWidth: '80px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '11px', color: '#888', marginBottom: '4px' }}>깔린 카드</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', justifyContent: 'center' }}>
              {faceUpSummary.map(({ creature, count, danger }) => (
                <div key={creature} style={{
                  fontSize: '13px',
                  color: danger ? '#e94560' : '#eee',
                  fontWeight: danger ? 'bold' : 'normal',
                }}>
                  {CREATURE_EMOJIS[creature]} {CREATURE_LABELS[creature]} ×{count}
                </div>
              ))}
            </div>
            <div style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>
              총 {player.faceUp.length}장
            </div>
          </div>
        </Html>
      )}

      {/* 연결 끊김 */}
      {!player.connected && (
        <Html position={[0, 0.4, 0]} center zIndexRange={[40, 0]} style={{ pointerEvents: 'none' }}>
          <div style={{ color: '#e94560', fontSize: '12px', fontWeight: 'bold', textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
            연결 끊김
          </div>
        </Html>
      )}
    </group>
  );
}
