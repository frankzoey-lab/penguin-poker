'use client';

import { useState } from 'react';
import {
  ClientPlayer,
  CreatureType,
  CREATURE_TYPES,
  CREATURE_EMOJIS,
  CREATURE_LABELS,
  Card as CardType,
} from '@/game/types';

interface CardOfferModalProps {
  selectedCard: CardType;
  players: ClientPlayer[];
  myId: string;
  onConfirm: (targetPlayerId: string, claim: CreatureType) => void;
  onCancel: () => void;
}

export default function CardOfferModal({
  selectedCard,
  players,
  myId,
  onConfirm,
  onCancel,
}: CardOfferModalProps) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const [claim, setClaim] = useState<CreatureType | null>(null);

  const otherPlayers = players.filter((p) => p.id !== myId && p.connected);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-card-bg rounded-2xl p-6 w-full max-w-sm space-y-4">
        <h3 className="text-lg font-bold text-center">카드 보내기</h3>

        <div className="text-center">
          <span className="text-3xl">{CREATURE_EMOJIS[selectedCard.creature]}</span>
          <p className="text-xs text-foreground/50 mt-1">
            실제: {CREATURE_LABELS[selectedCard.creature]}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium mb-2">누구에게?</p>
          <div className="grid grid-cols-2 gap-2">
            {otherPlayers.map((p) => (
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
                <span className="text-lg">{CREATURE_EMOJIS[c]}</span>
                <span className="mt-0.5">{CREATURE_LABELS[c]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2 bg-foreground/10 hover:bg-foreground/20 rounded-xl transition cursor-pointer"
          >
            취소
          </button>
          <button
            onClick={() => {
              if (targetId && claim) onConfirm(targetId, claim);
            }}
            disabled={!targetId || !claim}
            className="flex-1 py-2 bg-accent hover:bg-accent/80 text-white font-bold rounded-xl transition disabled:opacity-30 cursor-pointer"
          >
            보내기!
          </button>
        </div>
      </div>
    </div>
  );
}
