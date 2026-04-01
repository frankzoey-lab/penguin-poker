'use client';

import { CREATURE_LABELS, CREATURE_TYPES } from '@/game/types';
import CreatureIcon from './CreatureIcon';

interface RulesModalProps {
  onClose: () => void;
}

export default function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-card-bg rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">🪳 바퀴벌레 포커 룰</h2>
          <button
            onClick={onClose}
            className="text-foreground/40 hover:text-foreground text-2xl leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        <section className="space-y-2">
          <h3 className="font-bold text-warning">🃏 카드 구성</h3>
          <p className="text-sm text-foreground/70">총 64장 — 8종류 × 8장</p>
          <div className="grid grid-cols-4 gap-2">
            {CREATURE_TYPES.map((c) => (
              <div key={c} className="bg-background/50 rounded-lg px-2 py-1.5 flex flex-col items-center">
                <CreatureIcon creature={c} size={28} />
                <div className="text-xs text-foreground/60 mt-1">{CREATURE_LABELS[c]}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-warning">🎮 진행 방법</h3>
          <ol className="text-sm text-foreground/80 space-y-2 list-none">
            <li className="flex gap-2">
              <span className="text-accent font-bold shrink-0">1.</span>
              <span>내 턴에 손패에서 카드 1장을 골라 다른 플레이어에게 뒤집어서 보냅니다.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent font-bold shrink-0">2.</span>
              <span>이때 <strong>&ldquo;이건 ○○이다!&rdquo;</strong> 라고 주장합니다. 진실이어도 거짓이어도 됩니다.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent font-bold shrink-0">3.</span>
              <span>받는 사람은 3가지 중 하나를 선택합니다:</span>
            </li>
          </ol>
          <div className="space-y-1.5 ml-5">
            <div className="bg-success/10 rounded-lg px-3 py-2 text-sm">
              <span className="text-success font-bold">👍 맞다!</span>
              <span className="text-foreground/70 ml-2">→ 주장이 사실이면 <strong>보낸 사람</strong>이 카드를 앞면으로 가져감. 거짓이면 <strong>나</strong>가 가져감.</span>
            </div>
            <div className="bg-accent/10 rounded-lg px-3 py-2 text-sm">
              <span className="text-accent font-bold">👎 거짓이다!</span>
              <span className="text-foreground/70 ml-2">→ 주장이 거짓이면 <strong>보낸 사람</strong>이 카드를 앞면으로 가져감. 사실이면 <strong>나</strong>가 가져감.</span>
            </div>
            <div className="bg-warning/10 rounded-lg px-3 py-2 text-sm">
              <span className="text-warning font-bold">👀 몰래 보고 넘기기</span>
              <span className="text-foreground/70 ml-2">→ 카드를 몰래 확인하고 다른 플레이어에게 넘깁니다. 이미 본 사람이나 원래 보낸 사람에게는 못 넘깁니다.</span>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-warning">💀 패배 조건</h3>
          <div className="space-y-1.5 text-sm">
            <div className="flex items-start gap-2 bg-accent/10 rounded-lg px-3 py-2">
              <span className="text-accent font-bold shrink-0">①</span>
              <span>같은 종류 카드가 앞면으로 <strong>4장</strong> 쌓이면 즉시 패배</span>
            </div>
            <div className="flex items-start gap-2 bg-accent/10 rounded-lg px-3 py-2">
              <span className="text-accent font-bold shrink-0">②</span>
              <span>8종류를 <strong>1장씩</strong> 모두 모으면 패배</span>
            </div>
            <div className="flex items-start gap-2 bg-accent/10 rounded-lg px-3 py-2">
              <span className="text-accent font-bold shrink-0">③</span>
              <span>본인 턴에 <strong>손패가 0장</strong>이면 패배</span>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-warning">🔄 다음 턴</h3>
          <p className="text-sm text-foreground/70">
            카드를 앞면으로 받은 사람이 다음 턴의 공격자가 됩니다.
          </p>
        </section>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-accent hover:bg-accent/80 text-white font-bold rounded-xl transition cursor-pointer"
        >
          알겠어!
        </button>
      </div>
    </div>
  );
}
