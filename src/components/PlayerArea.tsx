'use client';

import { ClientPlayer, MAX_SAME_TO_LOSE, CREATURE_TYPES } from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface PlayerAreaProps {
  player: ClientPlayer;
  isActive: boolean;
  isTarget: boolean;
  isMe: boolean;
  color: string;
  onClick?: () => void;
}

export default function PlayerArea({
  player,
  isActive,
  isTarget,
  isMe,
  color,
  onClick,
}: PlayerAreaProps) {
  // Group face-up cards by creature
  const grouped: Record<string, number> = {};
  for (const card of player.faceUp) {
    grouped[card.creature] = (grouped[card.creature] || 0) + 1;
  }

  return (
    <div
      onClick={onClick}
      className={`bg-card-bg rounded-xl p-3 transition ${
        onClick ? 'cursor-pointer hover:ring-2 hover:ring-accent' : ''
      } ${isActive ? 'ring-2 ring-warning' : ''} ${
        isTarget ? 'ring-2 ring-accent animate-pulse' : ''
      } ${!player.connected ? 'opacity-40' : ''}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-sm truncate" style={{ color }}>
          {player.name}
          {isMe && <span className="text-foreground/40 font-normal text-xs ml-1">(나)</span>}
        </span>
        <span className="text-xs text-foreground/50">
          🃏 {player.handCount}
        </span>
      </div>

      <div className="flex flex-wrap gap-1">
        {CREATURE_TYPES.map((creature) => {
          const count = grouped[creature] ?? 0;
          return (
            <span
              key={creature}
              className={`flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded ${
                count >= MAX_SAME_TO_LOSE - 1 && count > 0
                  ? 'bg-accent/30 text-accent'
                  : count > 0
                  ? 'bg-foreground/10'
                  : 'bg-foreground/5 opacity-30'
              }`}
            >
              <CreatureIcon creature={creature} size={14} />
              <span>×{count}</span>
            </span>
          );
        })}
      </div>

      {!player.connected && (
        <p className="text-xs text-accent mt-1">연결 끊김</p>
      )}
    </div>
  );
}
