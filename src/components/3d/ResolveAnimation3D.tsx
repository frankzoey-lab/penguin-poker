'use client';

import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ResolveResult, CREATURE_LABELS } from '@/game/types';
import Card3D from './Card3D';

interface ResolveAnimation3DProps {
  result: ResolveResult;
  myId: string;
  onComplete: () => void;
}

// 애니메이션 단계: flipUp → hold → fadeOut
type Phase = 'flipUp' | 'hold' | 'fadeOut';

export default function ResolveAnimation3D({
  result,
  myId,
  onComplete,
}: ResolveAnimation3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cardGroupRef = useRef<THREE.Group>(null);
  const htmlRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('flipUp');
  const timer = useRef(0);
  const flipAngle = useRef(Math.PI); // 시작: 뒷면 (PI), 끝: 앞면 (0)
  const scale = useRef(0.5);
  const posY = useRef(0.5);
  const [showResult, setShowResult] = useState(false);

  const respondedTrue = result.response === 'true';
  const responderWon = result.isClaimCorrect === respondedTrue;
  const loserIsMe = result.loserId === myId;

  useEffect(() => {
    return () => { timer.current = 0; };
  }, []);

  useFrame((_, delta) => {
    timer.current += delta;

    if (phase === 'flipUp') {
      // 0~0.8초: 카드 뒤집기 + 줌인
      const t = Math.min(timer.current / 0.8, 1);
      const ease = 1 - Math.pow(1 - t, 3); // easeOutCubic
      flipAngle.current = Math.PI * (1 - ease);
      scale.current = 0.5 + ease * 1.5; // 0.5 → 2.0
      posY.current = 0.5 + ease * 1.0; // 약간 위로

      if (t >= 0.6 && !showResult) setShowResult(true);
      if (t >= 1) {
        setPhase('hold');
        timer.current = 0;
      }
    } else if (phase === 'hold') {
      // 1.5초 유지
      if (timer.current >= 1.5) {
        setPhase('fadeOut');
        timer.current = 0;
      }
    } else if (phase === 'fadeOut') {
      // 0.5초 페이드아웃
      const t = Math.min(timer.current / 0.5, 1);
      scale.current = 2.0 - t * 0.3;
      // Html은 useRef로 직접 DOM 조작
      if (htmlRef.current) {
        htmlRef.current.style.opacity = String(1 - t);
      }
      if (t >= 1) {
        onComplete();
      }
    }

    if (groupRef.current) {
      groupRef.current.position.y = posY.current;
      groupRef.current.scale.setScalar(scale.current);
    }
    if (cardGroupRef.current) {
      cardGroupRef.current.rotation.y = flipAngle.current;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.5, 1.5]}>
      {/* 카드 뒤집기 */}
      <group ref={cardGroupRef} rotation={[0, Math.PI, 0]}>
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <Card3D creature={result.card.creature} />
        </group>
      </group>

      {/* 결과 텍스트 오버레이 */}
      {showResult && (
        <Html
          position={[0, 0.55, 0]}
          center
          zIndexRange={[50, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div ref={htmlRef} style={{
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}>
            {/* 응답 */}
            <div style={{
              fontSize: '14px',
              color: '#ccc',
              marginBottom: '6px',
            }}>
              <span style={{ fontWeight: 'bold', color: '#fff' }}>
                {result.responderName}
              </span>
              {' → '}
              <span style={{
                fontWeight: 'bold',
                color: respondedTrue ? '#22c55e' : '#e94560',
              }}>
                {respondedTrue ? '"맞다!" 👍' : '"거짓이다!" 👎'}
              </span>
            </div>

            {/* 주장 vs 실제 */}
            <div style={{
              fontSize: '13px',
              color: '#aaa',
              marginBottom: '8px',
            }}>
              주장: {CREATURE_LABELS[result.claim]}
              {' '}
              <span style={{ color: result.isClaimCorrect ? '#22c55e' : '#e94560' }}>
                {result.isClaimCorrect ? '=' : '≠'}
              </span>
              {' '}
              실제: {CREATURE_LABELS[result.card.creature]}
            </div>

            {/* 패배자 */}
            <div style={{
              background: loserIsMe ? 'rgba(233,69,96,0.8)' : 'rgba(0,0,0,0.7)',
              padding: '8px 20px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              color: '#fff',
              border: loserIsMe ? '2px solid #e94560' : '1px solid rgba(255,255,255,0.2)',
            }}>
              {loserIsMe ? '😱 내가 카드를 받았다!' : `${result.loserName} 카드 받음!`}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
