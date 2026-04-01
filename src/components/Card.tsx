'use client';

import { Card as CardType, CREATURE_LABELS } from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface CardProps {
  card: CardType;
  faceDown?: boolean;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-10 h-14',
  md: 'w-14 h-20',
  lg: 'w-18 h-24',
};

const iconSizes = { sm: 20, md: 28, lg: 36 };

export default function Card({
  card,
  faceDown = false,
  selected = false,
  onClick,
  size = 'md',
}: CardProps) {
  if (faceDown) {
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses[size]} bg-accent-2 border-2 border-foreground/20 rounded-lg flex items-center justify-center select-none ${
          onClick ? 'cursor-pointer hover:border-accent transition' : ''
        } ${selected ? 'ring-2 ring-accent border-accent -translate-y-2' : ''}`}
      >
        <span className="text-foreground/30">?</span>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`${sizeClasses[size]} bg-card-bg border-2 border-foreground/20 rounded-lg flex flex-col items-center justify-center select-none ${
        onClick ? 'cursor-pointer hover:border-accent hover:-translate-y-1 transition' : ''
      } ${selected ? 'ring-2 ring-accent border-accent -translate-y-2' : ''}`}
      title={CREATURE_LABELS[card.creature]}
    >
      <CreatureIcon creature={card.creature} size={iconSizes[size]} />
      {size !== 'sm' && (
        <span className="text-[8px] text-foreground/50 mt-0.5">
          {CREATURE_LABELS[card.creature]}
        </span>
      )}
    </div>
  );
}
