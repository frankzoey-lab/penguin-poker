'use client';

import { useEffect } from 'react';
import { ResolveResult, CREATURE_LABELS } from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface ResolveModalProps {
  result: ResolveResult;
  myId: string;
  onClose: () => void;
}

export default function ResolveModal({ result, myId, onClose }: ResolveModalProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [onClose]);

  const claimCorrect = result.isClaimCorrect;
  const respondedTrue = result.response === 'true';
  // 응답자가 맞힌 경우: claimCorrect === respondedTrue
  const responderWon = claimCorrect === respondedTrue;
  const loserIsMe = result.loserId === myId;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 pointer-events-none">
      <div className="bg-card-bg rounded-2xl p-6 w-full max-w-sm space-y-4 animate-in fade-in zoom-in duration-200">
        {/* 응답 */}
        <div className="text-center">
          <p className="text-foreground/70 text-sm">
            <span className="font-bold text-foreground">{result.responderName}</span>
            이(가){' '}
            <span className={`font-bold ${respondedTrue ? 'text-success' : 'text-accent'}`}>
              {respondedTrue ? '"맞다!" 👍' : '"거짓이다!" 👎'}
            </span>
          </p>
        </div>

        {/* 실제 카드 vs 주장 */}
        <div className="flex items-center justify-center gap-4">
          <div className="flex flex-col items-center gap-1">
            <p className="text-xs text-foreground/40">주장</p>
            <CreatureIcon creature={result.claim} size={44} />
            <p className="text-xs text-foreground/60">{CREATURE_LABELS[result.claim]}</p>
          </div>
          <div className="text-2xl text-foreground/30">
            {claimCorrect ? '=' : '≠'}
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-xs text-foreground/40">실제</p>
            <CreatureIcon creature={result.card.creature} size={44} />
            <p className="text-xs text-foreground/60">{CREATURE_LABELS[result.card.creature]}</p>
          </div>
        </div>

        {/* 결과 */}
        <div className={`rounded-xl py-3 text-center ${loserIsMe ? 'bg-accent/20' : 'bg-foreground/10'}`}>
          <p className={`font-bold ${loserIsMe ? 'text-accent' : 'text-foreground'}`}>
            {loserIsMe ? '😱 내가 카드를 받았습니다!' : `${result.loserName}이(가) 카드를 받았습니다`}
          </p>
        </div>
      </div>
    </div>
  );
}
