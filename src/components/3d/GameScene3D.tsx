'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ClientGameState, CreatureType, Card as CardType, ResolveResult } from '@/game/types';
import { getSeatPositions } from '@/lib/seatLayout';
import { getPlayerColor } from '@/lib/playerColors';
import Lights from './Lights';
import PokerTable from './PokerTable';
import PlayerSeat3D from './PlayerSeat3D';
import MyHand3D from './MyHand3D';
import CardAnimation from './CardAnimation';
import ResolveAnimation3D from './ResolveAnimation3D';

type OfferStep = 'target' | 'card' | 'claim' | null;

interface GameScene3DProps {
  gameState: ClientGameState;
  myId: string;
  isMyTurn: boolean;
  offerStep: OfferStep;
  selectedTargetId: string | null;
  selectedCardId: number | null;
  onSelectTarget: (playerId: string) => void;
  onSelectCard: (cardId: number) => void;
  resolveResult: ResolveResult | null;
  onResolveComplete: () => void;
}

export default function GameScene3D({
  gameState,
  myId,
  isMyTurn,
  offerStep,
  selectedTargetId,
  selectedCardId,
  onSelectTarget,
  onSelectCard,
  resolveResult,
  onResolveComplete,
}: GameScene3DProps) {
  const myIndex = gameState.players.findIndex((p) => p.id === myId);
  const seats = getSeatPositions(gameState.players.length, myIndex);
  const offer = gameState.activeOffer;

  return (
    <div className="canvas-container" style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows
        style={{ background: '#12101a' }}
        camera={{ position: [0, 6, 6], fov: 50, near: 0.1, far: 50 }}
        onCreated={({ camera }) => { camera.lookAt(0, 0, 0.5); }}
      >
        <Lights />
        <PokerTable />
        <Suspense fallback={null}>

        {/* 플레이어 좌석 */}
        {gameState.players.map((player, i) => (
          <PlayerSeat3D
            key={player.id}
            player={player}
            position={seats[i].position}
            rotation={seats[i].rotation}
            color={getPlayerColor(i)}
            isActive={player.id === gameState.activePlayerId}
            isTarget={player.id === offer?.targetPlayerId && !isMyTurn}
            isSelected={player.id === selectedTargetId}
            isMe={player.id === myId}
            onClick={
              isMyTurn && (offerStep === 'target' || offerStep === 'card') && player.id !== myId && player.connected
                ? () => onSelectTarget(player.id)
                : undefined
            }
          />
        ))}

        {/* 오퍼 카드 애니메이션 */}
        {offer && gameState.phase === 'responding' && (
          <CardAnimation
            offer={offer}
            players={gameState.players}
            myId={myId}
          />
        )}

        {/* 리졸브 애니메이션 (카드 뒤집기) */}
        {resolveResult && (
          <ResolveAnimation3D
            result={resolveResult}
            myId={myId}
            onComplete={onResolveComplete}
          />
        )}

        {/* 내 손패 */}
        <MyHand3D
          cards={gameState.myHand}
          selectedCardId={selectedCardId}
          onSelectCard={isMyTurn && offerStep === 'card' ? onSelectCard : undefined}
          disabled={!isMyTurn || offerStep !== 'card'}
        />
        </Suspense>
      </Canvas>
    </div>
  );
}
