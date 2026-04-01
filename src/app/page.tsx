'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getSocket } from '@/lib/socket';
import { useGameStore } from '@/store/gameStore';
import RulesModal from '@/components/RulesModal';

type Step = 'name' | 'action';

export default function LobbyPage() {
  const router = useRouter();
  const { myName, setMyName, setRoomId, setGameState } = useGameStore();
  const [step, setStep] = useState<Step>(myName ? 'action' : 'name');
  const [nameInput, setNameInput] = useState(myName);
  const [joinCode, setJoinCode] = useState('');
  const [showJoin, setShowJoin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const joinRef = useRef<HTMLInputElement>(null);

  // persist 미들웨어가 localStorage에서 myName을 로드하면 step 자동 전환
  useEffect(() => {
    if (myName && step === 'name') {
      setNameInput(myName);
      setStep('action');
    }
  }, [myName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (step === 'name') nameRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (showJoin) joinRef.current?.focus();
  }, [showJoin]);

  useEffect(() => {
    const socket = getSocket();

    const onCreated = (roomId: string) => {
      setRoomId(roomId);
      setLoading(false);
      router.push(`/room/${roomId}`);
    };

    const onState = (state: Parameters<typeof setGameState>[0]) => {
      if (!state) return;
      setGameState(state);
      setRoomId(state.roomId);
      setLoading(false);
      router.push(`/room/${state.roomId}`);
    };

    const onError = (msg: string) => {
      setError(msg);
      setLoading(false);
    };

    socket.on('room:created', onCreated);
    socket.on('game:state', onState);
    socket.on('game:error', onError);

    return () => {
      socket.off('room:created', onCreated);
      socket.off('game:state', onState);
      socket.off('game:error', onError);
    };
  }, [router, setRoomId, setGameState]);

  const handleNameConfirm = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) { setError('이름을 입력해주세요.'); return; }
    setMyName(trimmed);
    setError('');
    setStep('action');
  };

  const handleCreate = () => {
    setError('');
    setLoading(true);
    getSocket().emit('room:create', { playerName: myName.trim() });
  };

  const handleJoin = () => {
    if (!joinCode.trim()) { setError('방 코드를 입력해주세요.'); return; }
    setError('');
    setLoading(true);
    getSocket().emit('room:join', {
      roomId: joinCode.trim().toUpperCase(),
      playerName: myName.trim(),
    });
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      <div className="w-full max-w-sm space-y-8">
        {/* 로고 */}
        <div className="text-center relative">
          <button
            onClick={() => setShowRules(true)}
            className="absolute right-0 top-0 w-8 h-8 rounded-full bg-foreground/10 hover:bg-foreground/20 text-foreground/50 hover:text-foreground text-sm font-bold transition cursor-pointer"
          >
            ?
          </button>
          <div className="text-6xl mb-3">🪳</div>
          <h1 className="text-3xl font-bold text-accent">바퀴벌레 포커</h1>
          <p className="text-foreground/50 text-sm mt-1">Cockroach Poker Online</p>
        </div>

        {step === 'name' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-center text-foreground/70 text-sm">
                게임에서 사용할 이름을 입력하세요
              </label>
              <input
                ref={nameRef}
                type="text"
                value={nameInput}
                onChange={(e) => { setNameInput(e.target.value); setError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && handleNameConfirm()}
                placeholder="닉네임"
                maxLength={12}
                className="w-full px-4 py-4 bg-card-bg border border-foreground/20 rounded-2xl text-foreground text-center text-lg placeholder:text-foreground/30 focus:outline-none focus:border-accent transition"
              />
            </div>
            {error && <p className="text-accent text-sm text-center">{error}</p>}
            <button
              onClick={handleNameConfirm}
              className="w-full py-3.5 bg-accent hover:bg-accent/80 text-white font-bold rounded-2xl transition cursor-pointer text-lg"
            >
              계속 →
            </button>
          </div>
        )}

        {step === 'action' && (
          <div className="space-y-3">
            {/* 이름 표시 + 수정 */}
            <div className="flex items-center justify-center gap-2 text-foreground/60 text-sm">
              <span>
                <span className="text-foreground font-bold">{myName}</span>
                님으로 접속
              </span>
              <button
                onClick={() => { setStep('name'); setShowJoin(false); setError(''); }}
                className="text-foreground/40 hover:text-foreground underline underline-offset-2 cursor-pointer"
              >
                변경
              </button>
            </div>

            {/* 방 만들기 */}
            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full py-5 bg-accent hover:bg-accent/80 text-white font-bold rounded-2xl transition disabled:opacity-50 cursor-pointer text-lg"
            >
              {loading ? '...' : '새 방 만들기'}
            </button>

            {/* 방 참가 */}
            {!showJoin ? (
              <button
                onClick={() => { setShowJoin(true); setError(''); }}
                disabled={loading}
                className="w-full py-5 bg-card-bg hover:bg-card-bg/80 text-foreground font-bold rounded-2xl border border-foreground/15 transition disabled:opacity-50 cursor-pointer text-lg"
              >
                방 코드로 참가
              </button>
            ) : (
              <div className="bg-card-bg rounded-2xl p-4 space-y-3 border border-foreground/15">
                <input
                  ref={joinRef}
                  type="text"
                  value={joinCode}
                  onChange={(e) => { setJoinCode(e.target.value.toUpperCase()); setError(''); }}
                  onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                  placeholder="방 코드 입력"
                  maxLength={6}
                  className="w-full px-4 py-3 bg-background border border-foreground/20 rounded-xl text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-accent transition tracking-[0.3em] text-center font-mono text-xl uppercase"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowJoin(false); setJoinCode(''); setError(''); }}
                    className="flex-1 py-2.5 bg-foreground/10 hover:bg-foreground/20 rounded-xl text-sm transition cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleJoin}
                    disabled={loading || !joinCode.trim()}
                    className="flex-1 py-2.5 bg-accent-2 hover:bg-accent-2/80 text-white font-bold rounded-xl transition disabled:opacity-40 cursor-pointer"
                  >
                    {loading ? '...' : '참가'}
                  </button>
                </div>
              </div>
            )}

            {error && <p className="text-accent text-sm text-center">{error}</p>}
          </div>
        )}

        <p className="text-center text-foreground/30 text-xs">
          2~6명 · 블러핑 카드 게임 · 같은 벌레 4장이면 패배!
        </p>
      </div>
    </div>
  );
}
