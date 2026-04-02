'use client';

import { Card as CardType, CREATURE_TYPES } from '@/game/types';
import Card3D from './Card3D';

interface MyHand3DProps {
  cards: CardType[];
  selectedCardId: number | null;
  onSelectCard?: (cardId: number) => void;
  disabled: boolean;
}

export default function MyHand3D({
  cards,
  selectedCardId,
  onSelectCard,
  disabled,
}: MyHand3DProps) {
  const total = cards.length;
  if (total === 0) return null;

  // creature별로 정렬
  const sorted = [...cards].sort((a, b) => {
    const ai = CREATURE_TYPES.indexOf(a.creature);
    const bi = CREATURE_TYPES.indexOf(b.creature);
    return ai - bi;
  });

  // 2줄로 배치
  const half = Math.ceil(total / 2);
  const topRow = sorted.slice(0, half);
  const bottomRow = sorted.slice(half);

  const spacing = 0.48;

  const renderRow = (row: CardType[], zOffset: number, yOffset: number) => (
    <group position={[0, yOffset, zOffset]}>
      {row.map((card, i) => {
        const count = row.length;
        const x = (i - (count - 1) / 2) * spacing;
        const isSelected = card.id === selectedCardId;

        return (
          <Card3D
            key={card.id}
            creature={card.creature}
            position={[x, 0, 0]}
            rotation={[0, 0, 0]}
            selected={isSelected}
            onClick={!disabled && onSelectCard ? () => onSelectCard(card.id) : undefined}
          />
        );
      })}
    </group>
  );

  return (
    <group position={[0, 1.6, 4.0]} rotation={[-0.5, 0, 0]}>
      {renderRow(topRow, -0.1, 0)}
      {renderRow(bottomRow, 0.55, -0.05)}
    </group>
  );
}
