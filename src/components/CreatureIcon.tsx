'use client';

import { CreatureType, CREATURE_EMOJIS } from '@/game/types';

interface CreatureIconProps {
  creature: CreatureType;
  size?: number;
}

export default function CreatureIcon({ creature, size = 32 }: CreatureIconProps) {
  return (
    <span
      style={{ fontSize: size * 0.85, lineHeight: 1 }}
      role="img"
      aria-label={creature}
    >
      {CREATURE_EMOJIS[creature]}
    </span>
  );
}
