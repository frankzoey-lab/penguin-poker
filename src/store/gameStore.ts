'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ClientGameState, LogEntry } from '@/game/types';

interface GameStore {
  myName: string;
  roomId: string | null;
  gameState: ClientGameState | null;
  logs: LogEntry[];
  connected: boolean;

  setMyName: (name: string) => void;
  setRoomId: (roomId: string | null) => void;
  setGameState: (state: ClientGameState | null) => void;
  addLog: (entry: LogEntry) => void;
  setConnected: (connected: boolean) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      myName: '',
      roomId: null,
      gameState: null,
      logs: [],
      connected: false,

      setMyName: (name) => set({ myName: name }),
      setRoomId: (roomId) => set({ roomId }),
      setGameState: (gameState) => set({ gameState }),
      addLog: (entry) =>
        set((s) => ({
          logs: [...s.logs.slice(-99), entry],
        })),
      setConnected: (connected) => set({ connected }),
      reset: () => set({ roomId: null, gameState: null, logs: [] }),
    }),
    {
      name: 'cockroach-poker',
      // myName만 저장, 나머지는 세션 한정
      partialize: (state) => ({ myName: state.myName }),
    }
  )
);
