export const CREATURE_TYPES = [
  'cockroach', 'bat', 'fly', 'toad', 'rat', 'scorpion', 'stinkbug', 'spider',
] as const;

export type CreatureType = (typeof CREATURE_TYPES)[number];

export const CREATURE_LABELS: Record<CreatureType, string> = {
  cockroach: '바퀴벌레',
  bat: '박쥐',
  fly: '파리',
  toad: '두꺼비',
  rat: '쥐',
  scorpion: '전갈',
  stinkbug: '노린재',
  spider: '거미',
};

export const CREATURE_EMOJIS: Record<CreatureType, string> = {
  cockroach: '🪳',
  bat: '🦇',
  fly: '🪰',
  toad: '🐸',
  rat: '🐀',
  scorpion: '🦂',
  stinkbug: '🐛',
  spider: '🕷️',
};

export const CARDS_PER_TYPE = 8;
export const MAX_SAME_TO_LOSE = 4;

export interface Card {
  id: number;
  creature: CreatureType;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  faceUp: Card[];
  connected: boolean;
}

export interface ActiveOffer {
  card: Card;
  claim: CreatureType;
  fromPlayerId: string;
  currentSenderId: string;
  targetPlayerId: string;
  seenByPlayerIds: string[];
  peekedBy: string | null; // 현재 타겟이 보기를 눌렀지만 아직 넘기지 않은 상태
}

export type GamePhase = 'waiting' | 'selecting' | 'responding' | 'finished';

export interface GameState {
  roomId: string;
  phase: GamePhase;
  players: Player[];
  activePlayerId: string;
  activeOffer: ActiveOffer | null;
  loserId: string | null;
  hostId: string;
}

// Client-facing types (no hidden info)
export interface ClientPlayer {
  id: string;
  name: string;
  handCount: number;
  faceUp: Card[];
  connected: boolean;
}

export interface ClientActiveOffer {
  claim: CreatureType;
  fromPlayerId: string;
  currentSenderId: string;
  targetPlayerId: string;
  seenByPlayerIds: string[];
  card: Card | null; // only visible if you peeked or are the current sender
  peekedBy: string | null;
}

export interface ClientGameState {
  roomId: string;
  phase: GamePhase;
  players: ClientPlayer[];
  myHand: Card[];
  activePlayerId: string;
  activeOffer: ClientActiveOffer | null;
  loserId: string | null;
  hostId: string;
}

export interface LogEntry {
  message: string;
  timestamp: number;
}

export interface ResolveResult {
  responderName: string;
  response: 'true' | 'false';
  isClaimCorrect: boolean;
  claim: CreatureType;
  card: Card;
  loserName: string;
  loserId: string;
}

// Socket events
export interface ServerToClientEvents {
  'game:state': (state: ClientGameState) => void;
  'game:log': (entry: LogEntry) => void;
  'game:error': (message: string) => void;
  'game:resolved': (result: ResolveResult) => void;
  'room:created': (roomId: string) => void;
  'room:disbanded': (reason: string) => void;
}

export interface ClientToServerEvents {
  'room:create': (data: { playerName: string }) => void;
  'room:join': (data: { roomId: string; playerName: string }) => void;
  'game:start': () => void;
  'game:offer': (data: { cardId: number; targetPlayerId: string; claim: CreatureType }) => void;
  'game:respond': (data: { response: 'true' | 'false' }) => void;
  'game:peek': () => void;
  'game:pass': (data: { targetPlayerId: string; claim: CreatureType }) => void;
}
