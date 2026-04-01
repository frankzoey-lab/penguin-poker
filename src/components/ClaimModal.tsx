'use client';

import { CreatureType, CREATURE_LABELS, CREATURE_TYPES, Card as CardType } from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface ClaimModalProps {
  card: CardType;
  onSelectClaim: (claim: CreatureType) => void;
  onBack: () => void;
}

export default function ClaimModal({ card, onSelectClaim, onBack }: ClaimModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-card-bg rounded-2xl p-6 w-full max-w-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">💬 뭐라고 주장할까?</h3>
          <button
            onClick={onBack}
            className="text-xs text-foreground/40 hover:text-foreground/70 cursor-pointer"
          >
            ← 뒤로
          </button>
        </div>

        <div className="bg-background rounded-xl py-3 flex flex-col items-center gap-1">
          <CreatureIcon creature={card.creature} size={48} />
          <p className="text-xs text-foreground/50">
            실제: {CREATURE_LABELS[card.creature]}
            {' · '}
            <span className="text-foreground/30">상대방에게는 안 보임</span>
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {CREATURE_TYPES.map((c) => (
            <button
              key={c}
              onClick={() => onSelectClaim(c)}
              className="flex flex-col items-center px-2 py-2.5 rounded-xl bg-background hover:bg-accent/20 hover:ring-1 hover:ring-accent transition cursor-pointer"
            >
              <CreatureIcon creature={c} size={32} />
              <span className="text-xs mt-1 text-foreground/70">{CREATURE_LABELS[c]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
