'use client';

import { LogEntry, ClientPlayer } from '@/game/types';
import { useEffect, useRef } from 'react';
import { getPlayerColor } from '@/lib/playerColors';

interface GameLogProps {
  logs: LogEntry[];
  players: ClientPlayer[];
}

// 로그 메시지에서 플레이어 이름을 찾아 색상 span으로 변환
function colorizeMessage(message: string, players: ClientPlayer[]) {
  // 이름이 긴 순서로 정렬 (부분 문자열 오매칭 방지)
  const sorted = [...players].sort((a, b) => b.name.length - a.name.length);

  type Segment = { text: string; color?: string };
  let segments: Segment[] = [{ text: message }];

  for (let i = 0; i < sorted.length; i++) {
    const { name } = sorted[i];
    const color = getPlayerColor(players.findIndex((p) => p.name === name));
    const next: Segment[] = [];

    for (const seg of segments) {
      if (seg.color) { next.push(seg); continue; }
      const parts = seg.text.split(name);
      for (let j = 0; j < parts.length; j++) {
        if (parts[j]) next.push({ text: parts[j] });
        if (j < parts.length - 1) next.push({ text: name, color });
      }
    }
    segments = next;
  }

  return segments;
}

export default function GameLog({ logs, players }: GameLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs.length]);

  return (
    <div className="bg-card-bg/50 rounded-xl p-3 max-h-40 overflow-y-auto">
      <h4 className="text-xs text-foreground/40 mb-2">게임 로그</h4>
      <div className="space-y-1">
        {logs.map((log, i) => {
          const segments = colorizeMessage(log.message, players);
          return (
            <p key={i} className="text-xs text-foreground/70">
              {segments.map((seg, j) =>
                seg.color
                  ? <span key={j} style={{ color: seg.color }} className="font-bold">{seg.text}</span>
                  : <span key={j}>{seg.text}</span>
              )}
            </p>
          );
        })}
        {logs.length === 0 && (
          <p className="text-xs text-foreground/30">아직 로그가 없습니다</p>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
