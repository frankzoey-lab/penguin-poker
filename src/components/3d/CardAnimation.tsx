'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ClientActiveOffer, ClientPlayer } from '@/game/types';
import { getSeatPositions } from '@/lib/seatLayout';
import Card3D from './Card3D';

interface CardAnimationProps {
  offer: ClientActiveOffer;
  players: ClientPlayer[];
  myId: string;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function CardAnimation({
  offer,
  players,
  myId,
}: CardAnimationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const prevOffer = useRef<string | null>(null);

  const myIndex = players.findIndex((p) => p.id === myId);
  const seats = getSeatPositions(players.length, myIndex);

  const senderIndex = players.findIndex((p) => p.id === offer.currentSenderId);
  const targetIndex = players.findIndex((p) => p.id === offer.targetPlayerId);

  const fromPos = senderIndex >= 0
    ? new THREE.Vector3(...seats[senderIndex].position)
    : new THREE.Vector3(0, 0.1, 0);
  const toPos = targetIndex >= 0
    ? new THREE.Vector3(...seats[targetIndex].position)
    : new THREE.Vector3(0, 0.1, 0);

  // 새 오퍼가 시작되면 애니메이션 리셋
  const offerKey = `${offer.currentSenderId}-${offer.targetPlayerId}`;
  useEffect(() => {
    if (prevOffer.current !== offerKey) {
      progress.current = 0;
      prevOffer.current = offerKey;
    }
  }, [offerKey]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (progress.current >= 1) return;

    progress.current = Math.min(progress.current + delta * 2.5, 1);
    const t = easeInOutCubic(progress.current);

    groupRef.current.position.lerpVectors(fromPos, toPos, t);
    groupRef.current.position.y += Math.sin(t * Math.PI) * 0.4;
  });

  // 카드 보여줄지 여부 — 보낸 사람이면 실제 카드, 아니면 뒷면
  const showFaceDown = !offer.card;

  return (
    <group ref={groupRef}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {offer.card ? (
          <Card3D creature={offer.card.creature} />
        ) : (
          <Card3D creature="penguin" faceDown />
        )}
      </group>
    </group>
  );
}
