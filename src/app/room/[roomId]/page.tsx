'use client';

import { useEffect, useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { getSocket } from '@/lib/socket';
import { useGameStore } from '@/store/gameStore';
import {
  ClientGameState,
  LogEntry,
  CreatureType,
  CREATURE_LABELS,
  ResolveResult,
} from '@/game/types';
import PlayerHand from '@/components/PlayerHand';
import PlayerArea from '@/components/PlayerArea';
import RulesModal from '@/components/RulesModal';
import GameLog from '@/components/GameLog';
import { getPlayerColor } from '@/lib/playerColors';
import ReceiveCardModal from '@/components/ReceiveCardModal';
import PassCardModal from '@/components/PassCardModal';
import ClaimModal from '@/components/ClaimModal';
import ResolveModal from '@/components/ResolveModal';
import CreatureIcon from '@/components/CreatureIcon';

// 내 턴 3단계 진행 상태
type OfferStep = 'target' | 'card' | 'claim' | null;

export default function RoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = use(params);
  const router = useRouter();
  const { myName, gameState, setGameState, logs, addLog, setRoomId } =
    useGameStore();

  // 3단계 선택 상태
  const [offerStep, setOfferStep] = useState<OfferStep>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);

  const [showRules, setShowRules] = useState(false);
  const [resolveResult, setResolveResult] = useState<ResolveResult | null>(null);

  const socket = getSocket();
  const myId = socket.id ?? '';

  // 내 턴이 끝나면 선택 초기화, responding 대상이 아니면 peek 상태 초기화
  useEffect(() => {
    if (!gameState) return;
    const isMyTurn = gameState.activePlayerId === myId && gameState.phase === 'selecting';
    const amIRespondingTarget =
      gameState.activeOffer?.targetPlayerId === myId && gameState.phase === 'responding';

    if (!isMyTurn) {
      setOfferStep(null);
      setSelectedTargetId(null);
      setSelectedCardId(null);
    } else if (offerStep === null) {
      setOfferStep('target');
    }

    // (peek 상태는 서버의 offer.peekedBy 로 관리됨)
  }, [gameState, myId]);

  // Register socket listeners (only once)
  useEffect(() => {
    const onState = (state: ClientGameState) => {
      setGameState(state);
      setRoomId(state.roomId);
    };
    const onLog = (entry: LogEntry) => addLog(entry);
    const onError = (msg: string) => alert(msg);
    const onResolved = (result: ResolveResult) => setResolveResult(result);
    const onDisbanded = (reason: string) => {
      alert(reason);
      router.push('/');
    };
    socket.on('game:state', onState);
    socket.on('game:log', onLog);
    socket.on('game:error', onError);
    socket.on('game:resolved', onResolved);
    socket.on('room:disbanded', onDisbanded);

    return () => {
      socket.off('game:state', onState);
      socket.off('game:log', onLog);
      socket.off('game:error', onError);
      socket.off('game:resolved', onResolved);
      socket.off('room:disbanded', onDisbanded);
    };
  }, [socket, setGameState, setRoomId, addLog, router]);

  // Join room on mount
  useEffect(() => {
    if (!myName) { router.push('/'); return; }
    socket.emit('room:join', { roomId, playerName: myName });
  }, [roomId, myName, router, socket]);

  const handleStartGame = useCallback(() => {
    socket.emit('game:start');
  }, [socket]);

  const handleSelectTarget = useCallback((playerId: string) => {
    setSelectedTargetId(playerId);
    setOfferStep('card');
  }, []);

  const handleSelectCard = useCallback((cardId: number) => {
    setSelectedCardId(cardId);
    setOfferStep('claim');
  }, []);

  const handleSelectClaim = useCallback((claim: CreatureType) => {
    if (selectedCardId === null || selectedTargetId === null) return;
    socket.emit('game:offer', { cardId: selectedCardId, targetPlayerId: selectedTargetId, claim });
    setOfferStep(null);
    setSelectedTargetId(null);
    setSelectedCardId(null);
  }, [socket, selectedCardId, selectedTargetId]);

  const handleRespond = useCallback((response: 'true' | 'false') => {
    socket.emit('game:respond', { response });
  }, [socket]);

  const handlePeek = useCallback(() => {
    socket.emit('game:peek');
    // 서버 state 업데이트 후 offer.peekedBy가 설정되면 PassCardModal이 자동으로 표시됨
  }, [socket]);

  const handlePass = useCallback((targetPlayerId: string, claim: CreatureType) => {
    socket.emit('game:pass', { targetPlayerId, claim });
  }, [socket]);

  if (!gameState) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-4xl animate-spin">🪳</div>
          <p className="text-foreground/60">방에 접속 중...</p>
        </div>
      </div>
    );
  }

  const me = gameState.players.find((p) => p.id === myId);
  const isHost = gameState.hostId === myId;
  const isMyTurn = gameState.activePlayerId === myId && gameState.phase === 'selecting';
  const amTarget = gameState.activeOffer?.targetPlayerId === myId;
  const offer = gameState.activeOffer;

  // 대기실
  if (gameState.phase === 'waiting') {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
        <div className="w-full max-w-md space-y-6">
          <div className="text-center relative">
            <button
              onClick={() => setShowRules(true)}
              className="absolute right-0 top-0 w-8 h-8 rounded-full bg-foreground/10 hover:bg-foreground/20 text-foreground/50 hover:text-foreground text-sm font-bold transition cursor-pointer"
            >
              ?
            </button>
            <h1 className="text-3xl font-bold text-accent">🪳 대기실</h1>
            <p className="text-foreground/60 mt-2">
              방 코드:{' '}
              <span className="font-mono font-bold text-foreground text-xl tracking-widest">
                {gameState.roomId}
              </span>
            </p>
          </div>
          <div className="bg-card-bg rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-sm text-foreground/70">
              플레이어 ({gameState.players.length}/6)
            </h3>
            {gameState.players.map((p) => (
              <div key={p.id} className="flex items-center justify-between bg-background/50 rounded-lg px-4 py-2">
                <span>
                  {p.name}
                  {p.id === myId && <span className="text-accent text-xs ml-2">(나)</span>}
                </span>
                {p.id === gameState.hostId && (
                  <span className="text-xs bg-warning/20 text-warning px-2 py-0.5 rounded">방장</span>
                )}
              </div>
            ))}
          </div>
          {isHost ? (
            <button
              onClick={handleStartGame}
              disabled={gameState.players.length < 2}
              className="w-full py-3 bg-accent hover:bg-accent/80 text-white font-bold rounded-xl transition disabled:opacity-30 cursor-pointer"
            >
              {gameState.players.length < 2 ? '2명 이상 필요합니다' : '게임 시작!'}
            </button>
          ) : (
            <p className="text-center text-foreground/50 text-sm">방장이 게임을 시작할 때까지 기다려주세요...</p>
          )}
        </div>
      </div>
    );
  }

  // 게임 종료
  if (gameState.phase === 'finished') {
    const loser = gameState.players.find((p) => p.id === gameState.loserId);
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <h1 className="text-4xl font-bold">게임 종료!</h1>
          <div className="bg-card-bg rounded-2xl p-6">
            <p className="text-6xl mb-4">💀</p>
            <p className="text-xl font-bold text-accent">{loser?.name ?? '알 수 없음'} 패배!</p>
            {loser && (
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {loser.faceUp.map((card, i) => (
                  <CreatureIcon key={i} creature={card.creature} size={32} />
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-accent hover:bg-accent/80 text-white font-bold rounded-xl transition cursor-pointer"
          >
            로비로 돌아가기
          </button>
          <GameLog logs={logs} players={gameState.players} />
        </div>
      </div>
    );
  }

  const senderName = gameState.players.find((p) => p.id === offer?.currentSenderId)?.name ?? '';
  const validPassTargets = offer
    ? gameState.players.filter(
        (p) => p.id !== offer.fromPlayerId && p.id !== myId && !offer.seenByPlayerIds.includes(p.id) && p.connected
      )
    : [];
  const canPeek = validPassTargets.length > 0;


  return (
    <div className="flex-1 flex flex-col p-3 gap-3 max-w-2xl mx-auto w-full">
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      {resolveResult && (
        <ResolveModal
          result={resolveResult}
          myId={myId}
          onClose={() => setResolveResult(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-sm font-bold text-accent">🪳 {gameState.roomId}</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRules(true)}
            className="w-7 h-7 rounded-full bg-foreground/10 hover:bg-foreground/20 text-foreground/50 hover:text-foreground text-xs font-bold transition cursor-pointer"
          >
            ?
          </button>
          <StatusBadge phase={gameState.phase} isMyTurn={isMyTurn} amTarget={amTarget} />
        </div>
      </div>

      {/* 단계 표시 (내 턴일 때) */}
      {isMyTurn && (
        <div className="flex items-center gap-2 text-xs">
          {(['target', 'card', 'claim'] as const).map((step, i) => {
            const labels = ['① 상대 선택', '② 카드 선택', '③ 주장 선택'];
            const done = (
              (step === 'target' && selectedTargetId) ||
              (step === 'card' && selectedCardId !== null) ||
              false
            );
            const active = offerStep === step;
            return (
              <span
                key={step}
                className={`px-2 py-1 rounded-full transition ${
                  active
                    ? 'bg-warning text-black font-bold'
                    : done
                    ? 'bg-success/30 text-success'
                    : 'bg-foreground/10 text-foreground/30'
                }`}
              >
                {labels[i]}
              </span>
            );
          })}
          {selectedTargetId && offerStep !== 'target' && (
            <button
              onClick={() => { setOfferStep('target'); setSelectedTargetId(null); setSelectedCardId(null); }}
              className="text-foreground/30 hover:text-foreground/60 ml-auto cursor-pointer"
            >
              처음부터
            </button>
          )}
        </div>
      )}

      {/* 모든 플레이어 (나 포함) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {gameState.players.map((p, i) => (
          <PlayerArea
            key={p.id}
            player={p}
            isActive={p.id === gameState.activePlayerId}
            isTarget={
              offerStep === 'target' && isMyTurn
                ? p.id === selectedTargetId
                : p.id === offer?.targetPlayerId
            }
            isMe={p.id === myId}
            color={getPlayerColor(i)}
            onClick={
              isMyTurn && offerStep === 'target' && p.id !== myId && p.connected
                ? () => handleSelectTarget(p.id)
                : undefined
            }
          />
        ))}
      </div>

      {/* Step 1 안내 */}
      {isMyTurn && offerStep === 'target' && (
        <p className="text-center text-warning text-sm font-bold animate-pulse">
          👆 카드를 보낼 상대를 선택하세요
        </p>
      )}

      {/* Step 3: 주장 선택 모달 */}
      {isMyTurn && offerStep === 'claim' && selectedCardId !== null && (() => {
        const card = gameState.myHand.find(c => c.id === selectedCardId);
        if (!card) return null;
        return (
          <ClaimModal
            card={card}
            onSelectClaim={handleSelectClaim}
            onBack={() => { setOfferStep('card'); setSelectedCardId(null); }}
          />
        );
      })()}

      {/* 진행 중인 오퍼 (내가 아닌 경우) */}
      {offer && !amTarget && !isMyTurn && (
        <div className="bg-card-bg rounded-xl p-4 text-center">
          <p className="text-sm text-foreground/70">
            <span className="font-bold text-foreground">
              {gameState.players.find((p) => p.id === offer.currentSenderId)?.name}
            </span>
            이(가){' '}
            <span className="font-bold text-foreground">
              {gameState.players.find((p) => p.id === offer.targetPlayerId)?.name}
            </span>
            에게 카드를 보냈습니다
          </p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <CreatureIcon creature={offer.claim} size={24} />
            <p className="text-lg">&ldquo;{CREATURE_LABELS[offer.claim]}이다!&rdquo;</p>
          </div>
          {offer.card && (
            <div className="flex items-center justify-center gap-1 mt-1">
              <CreatureIcon creature={offer.card.creature} size={16} />
              <p className="text-xs text-success">(실제: {CREATURE_LABELS[offer.card.creature]})</p>
            </div>
          )}
        </div>
      )}

      {/* Game log */}
      <GameLog logs={logs} players={gameState.players} />

      {/* Step 2: 카드 선택 */}
      {isMyTurn && offerStep === 'card' && (
        <p className="text-center text-warning text-sm font-bold animate-pulse">
          🃏 보낼 카드를 선택하세요
        </p>
      )}
      <PlayerHand
        cards={gameState.myHand}
        selectedCardId={selectedCardId}
        onSelectCard={isMyTurn && offerStep === 'card' ? handleSelectCard : () => {}}
        disabled={!isMyTurn || offerStep !== 'card'}
      />

      {/* 카드 받기 모달 (아직 peek 안 한 상태) */}
      {amTarget && gameState.phase === 'responding' && !offer?.peekedBy && (
        <ReceiveCardModal
          claim={offer!.claim}
          senderName={senderName}
          canPeek={canPeek}
          peekedCard={offer?.card ?? null}
          onRespond={handleRespond}
          onPeek={handlePeek}
        />
      )}

      {/* 넘기기 모달 (peek 완료 후 — 서버가 peekedBy 세팅 & 카드 공개) */}
      {offer?.peekedBy === myId && offer?.card && (
        <PassCardModal
          card={offer.card}
          validTargets={validPassTargets}
          onConfirm={handlePass}
        />
      )}
    </div>
  );
}

function StatusBadge({
  phase,
  isMyTurn,
  amTarget,
}: {
  phase: string;
  isMyTurn: boolean;
  amTarget: boolean;
}) {
  if (amTarget) {
    return (
      <span className="text-xs bg-accent/20 text-accent px-3 py-1 rounded-full animate-pulse">
        카드가 왔어요!
      </span>
    );
  }
  if (isMyTurn) {
    return (
      <span className="text-xs bg-warning/20 text-warning px-3 py-1 rounded-full">
        내 턴
      </span>
    );
  }
  return (
    <span className="text-xs bg-foreground/10 text-foreground/50 px-3 py-1 rounded-full">
      대기 중
    </span>
  );
}
