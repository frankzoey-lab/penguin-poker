'use client';

import {
  CreatureType,
  CREATURE_LABELS,
  Card as CardType,
} from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface ReceiveCardModalProps {
  claim: CreatureType;
  senderName: string;
  canPeek: boolean;
  peekedCard: CardType | null; // non-null if already peeked (the player is the current sender who already saw it)
  onRespond: (response: 'true' | 'false') => void;
  onPeek: () => void;
}

export default function ReceiveCardModal({
  claim,
  senderName,
  canPeek,
  peekedCard,
  onRespond,
  onPeek,
}: ReceiveCardModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-card-bg rounded-2xl p-6 w-full max-w-sm space-y-5">
        <h3 className="text-lg font-bold text-center">카드를 받았습니다!</h3>

        <div className="text-center space-y-2">
          <p className="text-foreground/70">
            <span className="font-bold text-foreground">{senderName}</span>
            이(가) 말합니다:
          </p>
          <div className="bg-background rounded-xl py-4 px-6 flex flex-col items-center">
            <CreatureIcon creature={claim} size={48} />
            <p className="text-lg font-bold mt-2">
              &ldquo;이건 {CREATURE_LABELS[claim]}이다!&rdquo;
            </p>
          </div>
          {peekedCard && (
            <div className="bg-success/20 rounded-xl py-2 px-4 flex items-center justify-center gap-2">
              <CreatureIcon creature={peekedCard.creature} size={20} />
              <p className="text-sm text-success">
                실제: {CREATURE_LABELS[peekedCard.creature]}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex gap-2">
            <button
              onClick={() => onRespond('true')}
              className="flex-1 py-3 bg-success/80 hover:bg-success text-black font-bold rounded-xl transition cursor-pointer"
            >
              맞다! 👍
            </button>
            <button
              onClick={() => onRespond('false')}
              className="flex-1 py-3 bg-accent hover:bg-accent/80 text-white font-bold rounded-xl transition cursor-pointer"
            >
              거짓이다! 👎
            </button>
          </div>

          {canPeek && !peekedCard && (
            <button
              onClick={onPeek}
              className="w-full py-3 bg-warning/80 hover:bg-warning text-black font-bold rounded-xl transition cursor-pointer"
            >
              몰래 보고 넘기기 👀
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
