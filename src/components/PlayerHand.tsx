'use client';

import { Card as CardType } from '@/game/types';
import Card from './Card';

interface PlayerHandProps {
  cards: CardType[];
  selectedCardId: number | null;
  onSelectCard: (cardId: number) => void;
  disabled: boolean;
}

export default function PlayerHand({
  cards,
  selectedCardId,
  onSelectCard,
  disabled,
}: PlayerHandProps) {
  return (
    <div className="bg-card-bg/50 rounded-2xl p-4">
      <h3 className="text-sm text-foreground/60 mb-2">
        내 손패 ({cards.length}장)
      </h3>
      <div className="flex flex-wrap gap-2 justify-center">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            selected={selectedCardId === card.id}
            onClick={disabled ? undefined : () => onSelectCard(card.id)}
            size="md"
          />
        ))}
        {cards.length === 0 && (
          <p className="text-foreground/40 text-sm py-4">카드가 없습니다</p>
        )}
      </div>
    </div>
  );
}
