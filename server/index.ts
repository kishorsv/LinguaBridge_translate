import http from 'http';
import { parse } from 'url';
import next from 'next';
import { WebSocketServer } from 'ws';
import dotenv from 'dotenv';
import { sessionManager } from './realtime/session-manager';

dotenv.config();

const port = parseInt(process.env.PORT || '3000', 10);
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

async function startServer() {
  await app.prepare();

  const server = http.createServer((req, res) => {
    const parsedUrl = parse(req.url || '', true);
    handle(req, res, parsedUrl);
  });

  const wss = new WebSocketServer({ noServer: true });

  // Handle WebSocket upgrades for real-time streaming
  server.on('upgrade', (req, socket, head) => {
    const { pathname, query } = parse(req.url || '', true);

    if (pathname === '/api/realtime/ws') {
      const token = (query.token as string) || (req.headers['sec-websocket-protocol'] as string);

      if (!token) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }

      wss.handleUpgrade(req, socket, head, (ws) => {
        sessionManager.handleWebSocketConnection(ws, token);
      });
    } else {
      socket.destroy();
    }
  });

  server.listen(port, () => {
    console.log(`> LinguaBridge AI Server ready on http://localhost:${port}`);
    console.log(`> Real-time WebSocket Gateway active on ws://localhost:${port}/api/realtime/ws`);
  });

  const shutdown = () => {
    console.log('\nShutting down LinguaBridge AI server gracefully...');
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
