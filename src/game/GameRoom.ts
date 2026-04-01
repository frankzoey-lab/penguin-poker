import { Server, Socket } from 'socket.io';
import {
  GameState,
  GamePhase,
  Player,
  Card,
  CreatureType,
  ClientGameState,
  ClientPlayer,
  ClientActiveOffer,
  ActiveOffer,
  LogEntry,
  ResolveResult,
  MAX_SAME_TO_LOSE,
  CREATURE_LABELS,
  CREATURE_TYPES,
} from './types';
import { deal } from './Deck';

export class GameRoom {
  state: GameState;
  private io: Server;
  private logs: LogEntry[] = [];
  private inactivityTimeout: ReturnType<typeof setTimeout> | null = null;
  onDestroy?: () => void;

  constructor(roomId: string, io: Server) {
    this.io = io;
    this.state = {
      roomId,
      phase: 'waiting',
      players: [],
      activePlayerId: '',
      activeOffer: null,
      loserId: null,
      hostId: '',
    };
    this.resetInactivityTimer();
  }

  private resetInactivityTimer() {
    if (this.inactivityTimeout) clearTimeout(this.inactivityTimeout);
    this.inactivityTimeout = setTimeout(() => {
      this.onDestroy?.();
    }, 30 * 60 * 1000);
  }

  addPlayer(socket: Socket, name: string): boolean {
    // 같은 소켓 ID — 이미 방에 있음, state 재동기화
    const existingById = this.state.players.find((p) => p.id === socket.id);
    if (existingById) {
      existingById.connected = true;
      socket.join(this.state.roomId);
      this.broadcastState();
      return true;
    }

    if (this.state.phase !== 'waiting') return false;
    if (this.state.players.length >= 6) return false;

    // 대기 중 동명이인 거부
    if (this.state.players.some((p) => p.name === name)) return false;

    const player: Player = {
      id: socket.id,
      name,
      hand: [],
      faceUp: [],
      connected: true,
    };
    this.state.players.push(player);
    if (this.state.players.length === 1) {
      this.state.hostId = socket.id;
    }

    socket.join(this.state.roomId);
    this.resetInactivityTimer();
    this.broadcastState();
    return true;
  }

  removePlayer(socketId: string) {
    const idx = this.state.players.findIndex((p) => p.id === socketId);
    if (idx === -1) return;

    if (this.state.phase === 'waiting') {
      this.state.players.splice(idx, 1);
      if (this.state.hostId === socketId && this.state.players.length > 0) {
        this.state.hostId = this.state.players[0].id;
      }
      this.broadcastState();
    } else {
      // 게임 중 접속 종료 → 즉시 방 폭파
      const name = this.state.players[idx].name;
      this.io
        .to(this.state.roomId)
        .emit('room:disbanded', `${name}이(가) 접속을 종료하여 게임이 중단되었습니다.`);
      this.onDestroy?.();
    }
  }

  startGame(requesterId: string): boolean {
    if (requesterId !== this.state.hostId) return false;
    if (this.state.players.length < 2) return false;
    if (this.state.phase !== 'waiting') return false;

    const hands = deal(this.state.players.length);
    this.state.players.forEach((p, i) => {
      p.hand = hands[i];
      p.faceUp = [];
    });

    this.state.phase = 'selecting';
    this.state.activePlayerId = this.state.players[0].id;
    this.state.activeOffer = null;
    this.state.loserId = null;
    this.logs = [];

    this.addLog('게임이 시작되었습니다!');
    this.addLog(`${this.getPlayerName(this.state.activePlayerId)}의 턴입니다.`);
    this.broadcastState();
    return true;
  }

  offerCard(senderId: string, cardId: number, targetId: string, claim: CreatureType): boolean {
    if (this.state.phase !== 'selecting') return false;
    if (this.state.activePlayerId !== senderId) return false;

    const sender = this.findPlayer(senderId);
    const target = this.findPlayer(targetId);
    if (!sender || !target) return false;
    if (senderId === targetId) return false;

    const cardIdx = sender.hand.findIndex((c) => c.id === cardId);
    if (cardIdx === -1) return false;

    const card = sender.hand.splice(cardIdx, 1)[0];

    this.state.activeOffer = {
      card,
      claim,
      fromPlayerId: senderId,
      currentSenderId: senderId,
      targetPlayerId: targetId,
      seenByPlayerIds: [],
      peekedBy: null,
    };
    this.state.phase = 'responding';

    this.addLog(
      `${this.getPlayerName(senderId)}이(가) ${this.getPlayerName(targetId)}에게 카드를 보냈습니다. "${CREATURE_LABELS[claim]}이다!"`
    );
    this.resetInactivityTimer();
    this.broadcastState();
    return true;
  }

  respond(responderId: string, response: 'true' | 'false'): boolean {
    if (this.state.phase !== 'responding') return false;
    const offer = this.state.activeOffer;
    if (!offer) return false;
    if (offer.targetPlayerId !== responderId) return false;
    // 몰래 보기를 이미 한 경우 응답 불가 (반드시 넘겨야 함)
    if (offer.peekedBy === responderId) return false;

    const isClaimCorrect = offer.card.creature === offer.claim;
    const respondedTrue = response === 'true';
    const responderCorrect = respondedTrue === isClaimCorrect;

    const loserId = responderCorrect ? offer.currentSenderId : responderId;
    const loser = this.findPlayer(loserId)!;
    loser.faceUp.push(offer.card);

    const resultMsg = respondedTrue
      ? `${this.getPlayerName(responderId)}이(가) "맞다!"고 했습니다.`
      : `${this.getPlayerName(responderId)}이(가) "거짓이다!"고 했습니다.`;

    const actualMsg = `실제 카드: ${CREATURE_LABELS[offer.card.creature]} → ${this.getPlayerName(loserId)}이(가) 카드를 받습니다.`;
    this.addLog(resultMsg);
    this.addLog(actualMsg);

    const resolveResult: ResolveResult = {
      responderName: this.getPlayerName(responderId),
      response,
      isClaimCorrect,
      claim: offer.claim,
      card: offer.card,
      loserName: this.getPlayerName(loserId),
      loserId,
    };
    this.io.to(this.state.roomId).emit('game:resolved', resolveResult);

    this.state.activeOffer = null;

    if (this.checkGameOver(loserId)) return true;

    this.state.phase = 'selecting';
    this.state.activePlayerId = loserId;
    this.addLog(`${this.getPlayerName(loserId)}의 턴입니다.`);
    this.resetInactivityTimer();
    this.broadcastState();
    return true;
  }

  peek(peekerId: string): boolean {
    if (this.state.phase !== 'responding') return false;
    const offer = this.state.activeOffer;
    if (!offer) return false;
    if (offer.targetPlayerId !== peekerId) return false;
    if (offer.peekedBy) return false; // 이미 보기 중

    const validTargets = this.getValidPassTargets(offer, peekerId);
    if (validTargets.length === 0) return false;

    // 카드를 본 사람으로 등록 → 이후 canSeeCard에서 카드가 보임
    offer.seenByPlayerIds.push(peekerId);
    offer.peekedBy = peekerId;

    this.addLog(`${this.getPlayerName(peekerId)}이(가) 카드를 몰래 봤습니다.`);
    this.broadcastState();
    return true;
  }

  peekAndPass(peekerId: string, newTargetId: string, newClaim: CreatureType): boolean {
    if (this.state.phase !== 'responding') return false;
    const offer = this.state.activeOffer;
    if (!offer) return false;
    if (offer.targetPlayerId !== peekerId) return false;
    // peek() 를 먼저 호출했어야 함
    if (offer.peekedBy !== peekerId) return false;

    const validTargets = this.getValidPassTargets(offer, peekerId);
    if (!validTargets.find((p) => p.id === newTargetId)) return false;

    // seenByPlayerIds 에는 peek() 에서 이미 추가됨
    offer.peekedBy = null;
    offer.currentSenderId = peekerId;
    offer.targetPlayerId = newTargetId;
    offer.claim = newClaim;

    this.addLog(
      `${this.getPlayerName(peekerId)}이(가) ${this.getPlayerName(newTargetId)}에게 넘겼습니다. "${CREATURE_LABELS[newClaim]}이다!"`
    );
    this.resetInactivityTimer();
    this.broadcastState();
    return true;
  }

  canPeek(playerId: string): boolean {
    const offer = this.state.activeOffer;
    if (!offer) return false;
    if (offer.targetPlayerId !== playerId) return false;
    if (offer.peekedBy) return false; // 이미 누군가 보기 중
    return this.getValidPassTargets(offer, playerId).length > 0;
  }

  private getValidPassTargets(offer: ActiveOffer, peekerId: string): Player[] {
    return this.state.players.filter(
      (p) =>
        p.id !== offer.fromPlayerId &&
        p.id !== peekerId &&
        !offer.seenByPlayerIds.includes(p.id) &&
        p.connected
    );
  }

  private checkGameOver(nextActivePlayerId?: string): boolean {
    for (const player of this.state.players) {
      const counts: Record<string, number> = {};
      for (const card of player.faceUp) {
        counts[card.creature] = (counts[card.creature] || 0) + 1;
        if (counts[card.creature] >= MAX_SAME_TO_LOSE) {
          this.state.phase = 'finished';
          this.state.loserId = player.id;
          this.addLog(`${this.getPlayerName(player.id)}이(가) ${CREATURE_LABELS[card.creature]} ${MAX_SAME_TO_LOSE}장으로 패배했습니다!`);
          this.broadcastState();
          return true;
        }
      }
      // 8종류 모두 1장씩 모으면 패배
      if (Object.keys(counts).length >= CREATURE_TYPES.length) {
        this.state.phase = 'finished';
        this.state.loserId = player.id;
        this.addLog(`${this.getPlayerName(player.id)}이(가) 8종류 모두 모아서 패배했습니다!`);
        this.broadcastState();
        return true;
      }
    }

    // Check if next active player has no cards
    const activePlayer = this.findPlayer(nextActivePlayerId ?? this.state.activePlayerId);
    if (activePlayer && activePlayer.hand.length === 0) {
      this.state.phase = 'finished';
      this.state.loserId = activePlayer.id;
      this.addLog(`${this.getPlayerName(activePlayer.id)}이(가) 손패가 없어 패배했습니다!`);
      this.broadcastState();
      return true;
    }

    return false;
  }

  getClientState(forPlayerId: string): ClientGameState {
    const me = this.findPlayer(forPlayerId);
    return {
      roomId: this.state.roomId,
      phase: this.state.phase,
      players: this.state.players.map(
        (p): ClientPlayer => ({
          id: p.id,
          name: p.name,
          handCount: p.hand.length,
          faceUp: p.faceUp,
          connected: p.connected,
        })
      ),
      myHand: me?.hand ?? [],
      activePlayerId: this.state.activePlayerId,
      activeOffer: this.getClientOffer(forPlayerId),
      loserId: this.state.loserId,
      hostId: this.state.hostId,
    };
  }

  private getClientOffer(forPlayerId: string): ClientActiveOffer | null {
    const offer = this.state.activeOffer;
    if (!offer) return null;

    const canSeeCard =
      offer.currentSenderId === forPlayerId ||
      offer.seenByPlayerIds.includes(forPlayerId) ||
      offer.fromPlayerId === forPlayerId;

    return {
      claim: offer.claim,
      fromPlayerId: offer.fromPlayerId,
      currentSenderId: offer.currentSenderId,
      targetPlayerId: offer.targetPlayerId,
      seenByPlayerIds: offer.seenByPlayerIds,
      card: canSeeCard ? offer.card : null,
      peekedBy: offer.peekedBy,
    };
  }

  private broadcastState() {
    for (const player of this.state.players) {
      this.io.to(player.id).emit('game:state', this.getClientState(player.id));
    }
  }

  private addLog(message: string) {
    const entry: LogEntry = { message, timestamp: Date.now() };
    this.logs.push(entry);
    this.io.to(this.state.roomId).emit('game:log', entry);
  }

  private findPlayer(id: string): Player | undefined {
    return this.state.players.find((p) => p.id === id);
  }

  private getPlayerName(id: string): string {
    return this.findPlayer(id)?.name ?? '알 수 없음';
  }

  destroy() {
    if (this.inactivityTimeout) clearTimeout(this.inactivityTimeout);
  }
}
