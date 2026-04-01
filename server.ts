import { createServer } from 'http';
import next from 'next';
import { Server } from 'socket.io';
import { GameManager } from './src/game/GameManager';
import { registerHandlers } from './src/game/handlers';

import { networkInterfaces } from 'os';

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);

function getLocalIPs(): string[] {
  const nets = networkInterfaces();
  const ips: string[] = [];
  for (const ifaces of Object.values(nets)) {
    for (const iface of ifaces ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

const httpServer = createServer();

const app = next({ dev, port, httpServer });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  httpServer.on('request', (req, res) => {
    handle(req, res);
  });

  const io = new Server(httpServer, {
    cors: { origin: '*' },
    path: '/socket.io',
  });

  const manager = new GameManager(io);
  registerHandlers(io, manager);

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`> Local:   http://localhost:${port}`);
    for (const ip of getLocalIPs()) {
      console.log(`> Network: http://${ip}:${port}`);
    }
  });
});
