import WebSocket from 'ws';
import jwt from 'jsonwebtoken';
import { RealtimeSession } from './realtime-session';
import { ClientEvent } from '../../lib/realtime/protocol';

export interface SessionTokenPayload {
  sessionId: string;
  sourceLanguage: string;
  targetLanguage: string;
  userId?: string;
  exp: number;
}

export class SessionManager {
  private static instance: SessionManager;
  private activeSessions = new Map<string, RealtimeSession>();
  private secretKey: string;

  private constructor() {
    this.secretKey = process.env.AUTH_SECRET || 'linguabridge-fallback-secret-production-32chars';
  }

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  /**
   * Generates a signed ephemeral client authorization token for realtime streaming.
   * Never exposes the underlying GOOGLE_AI_API_KEY.
   */
  public generateSessionToken(
    sessionId: string,
    sourceLanguage = 'kn-IN',
    targetLanguage = 'en-US',
    userId?: string
  ): { clientToken: string; expiresAt: string } {
    const expiresInSeconds = 3600; // 1 hour expiration
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000).toISOString();

    const clientToken = jwt.sign(
      {
        sessionId,
        sourceLanguage,
        targetLanguage,
        userId,
      },
      this.secretKey,
      { expiresIn: '1h' }
    );

    return { clientToken, expiresAt };
  }

  /**
   * Validates an ephemeral client token.
   */
  public verifySessionToken(token: string): SessionTokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.secretKey) as SessionTokenPayload;
      return decoded;
    } catch {
      return null;
    }
  }

  /**
   * Handles a new incoming client WebSocket connection.
   */
  public async handleWebSocketConnection(ws: WebSocket, token: string): Promise<RealtimeSession | null> {
    const payload = this.verifySessionToken(token);
    if (!payload) {
      ws.close(4001, 'Unauthorized: Invalid or expired realtime session token');
      return null;
    }

    const { sessionId, sourceLanguage, targetLanguage } = payload;

    // Terminate any previous session instance for this ID if reconnecting
    const existing = this.activeSessions.get(sessionId);
    if (existing) {
      existing.close();
      this.activeSessions.delete(sessionId);
    }

    const session = new RealtimeSession(sessionId, ws, sourceLanguage, targetLanguage);
    this.activeSessions.set(sessionId, session);

    await session.initialize();

    ws.on('message', (data: WebSocket.RawData) => {
      try {
        const text = data.toString('utf-8');
        const event = JSON.parse(text) as ClientEvent;
        session.handleClientEvent(event);
      } catch (err) {
        console.error('Invalid client WebSocket event format:', err);
      }
    });

    ws.on('close', () => {
      session.close();
      this.activeSessions.delete(sessionId);
    });

    ws.on('error', (err) => {
      console.error(`WebSocket error in session ${sessionId}:`, err);
      session.close();
      this.activeSessions.delete(sessionId);
    });

    return session;
  }

  public getSession(sessionId: string): RealtimeSession | undefined {
    return this.activeSessions.get(sessionId);
  }

  public getActiveSessionCount(): number {
    return this.activeSessions.size;
  }
}

export const sessionManager = SessionManager.getInstance();
