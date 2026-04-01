'use client';

import { useState } from 'react';
import {
  ClientPlayer,
  CreatureType,
  CREATURE_TYPES,
  CREATURE_LABELS,
  Card as CardType,
} from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface PassCardModalProps {
  card: CardType;
  validTargets: ClientPlayer[];
  onConfirm: (targetPlayerId: string, claim: CreatureType) => void;
}

export default function PassCardModal({
  card,
  validTargets,
  onConfirm,
}: PassCardModalProps) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const [claim, setClaim] = useState<CreatureType | null>(null);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-card-bg rounded-2xl p-6 w-full max-w-sm space-y-4">
        <h3 className="text-lg font-bold text-center">카드 넘기기 👀</h3>

        <div className="flex flex-col items-center bg-success/20 rounded-xl py-3 gap-1">
          <CreatureIcon creature={card.creature} size={36} />
          <p className="text-sm text-success">
            실제: {CREATURE_LABELS[card.creature]}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">누구에게 넘길까?</p>
          <div className="grid grid-cols-2 gap-2">
            {validTargets.map((p) => (
              <button
                key={p.id}
                onClick={() => setTargetId(p.id)}
                className={`px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
                  targetId === p.id
                    ? 'bg-accent text-white'
                    : 'bg-background hover:bg-foreground/10'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">뭐라고 주장할까?</p>
          <div className="grid grid-cols-4 gap-2">
            {CREATURE_TYPES.map((c) => (
              <button
                key={c}
                onClick={() => setClaim(c)}
                className={`flex flex-col items-center px-2 py-2 rounded-lg text-xs transition cursor-pointer ${
                  claim === c
                    ? 'bg-accent text-white'
                    : 'bg-background hover:bg-foreground/10'
                }`}
              >
                <CreatureIcon creature={c} size={24} />
              <span className="mt-0.5">{CREATURE_LABELS[c]}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            if (targetId && claim) onConfirm(targetId, claim);
          }}
          disabled={!targetId || !claim}
          className="w-full py-2 bg-warning hover:bg-warning/80 text-black font-bold rounded-xl transition disabled:opacity-30 cursor-pointer"
        >
          넘기기!
        </button>
      </div>
    </div>
  );
}
