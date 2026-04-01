import { Server, Socket } from 'socket.io';
import { GameManager } from './GameManager';
import { ClientToServerEvents, ServerToClientEvents } from './types';

type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function registerHandlers(io: Server, manager: GameManager) {
  io.on('connection', (socket: GameSocket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('room:create', ({ playerName }) => {
      const room = manager.createRoom();
      room.addPlayer(socket, playerName);
      socket.emit('room:created', room.state.roomId);
    });

    socket.on('room:join', ({ roomId, playerName }) => {
      const room = manager.getRoom(roomId);
      if (!room) {
        socket.emit('game:error', '존재하지 않는 방입니다.');
        return;
      }
      const ok = room.addPlayer(socket, playerName);
      if (!ok) {
        socket.emit('game:error', '방에 참가할 수 없습니다. (이미 게임 중이거나 인원 초과)');
        return;
      }
    });

    socket.on('game:start', () => {
      const room = manager.findRoomByPlayerId(socket.id);
      if (!room) return;
      const ok = room.startGame(socket.id);
      if (!ok) {
        socket.emit('game:error', '게임을 시작할 수 없습니다.');
      }
    });

    socket.on('game:offer', ({ cardId, targetPlayerId, claim }) => {
      const room = manager.findRoomByPlayerId(socket.id);
      if (!room) return;
      const ok = room.offerCard(socket.id, cardId, targetPlayerId, claim);
      if (!ok) {
        socket.emit('game:error', '잘못된 액션입니다.');
      }
    });

    socket.on('game:respond', ({ response }) => {
      const room = manager.findRoomByPlayerId(socket.id);
      if (!room) return;

      if (response === 'true' || response === 'false') {
        const ok = room.respond(socket.id, response);
        if (!ok) {
          socket.emit('game:error', '잘못된 액션입니다.');
        }
      }
    });

    socket.on('game:peek', () => {
      const room = manager.findRoomByPlayerId(socket.id);
      if (!room) return;
      const ok = room.peek(socket.id);
      if (!ok) {
        socket.emit('game:error', '잘못된 액션입니다.');
      }
    });

    socket.on('game:pass', ({ targetPlayerId, claim }) => {
      const room = manager.findRoomByPlayerId(socket.id);
      if (!room) return;
      const ok = room.peekAndPass(socket.id, targetPlayerId, claim);
      if (!ok) {
        socket.emit('game:error', '잘못된 액션입니다.');
      }
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
      const room = manager.findRoomByPlayerId(socket.id);
      if (room) {
        room.removePlayer(socket.id);
      }
    });
  });
}
