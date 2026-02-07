import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketEvents {
  'user-joined': (data: { userId: number }) => void;
  'story-action-received': (data: { userId: number; action: string }) => void;
  'story-updated': (data: {
    story: string;
    location: string;
    choices: Array<{ text: string; description: string }>;
  }) => void;
  'user-left': (data: { userId: number }) => void;
  'user-disconnected': (data: { userId: number }) => void;
}

export function useSocket(sessionId?: number) {
  const socketRef = useRef<Socket | null>(null);
  const listenersRef = useRef<Map<string, Set<Function>>>(new Map());

  // ソケット接続
  useEffect(() => {
    if (!sessionId) return;

    const socket = io(window.location.origin, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
      socket.emit('join-session', { sessionId, userId: Math.random() });
    });

    socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
    });

    socketRef.current = socket;

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [sessionId]);

  // イベントリスナー登録
  const on = useCallback(
    <K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]) => {
      if (!socketRef.current) return;

      if (!listenersRef.current.has(event)) {
        listenersRef.current.set(event, new Set());
      }
      listenersRef.current.get(event)!.add(callback);

      socketRef.current.on(event, callback as any);

      return () => {
        if (socketRef.current) {
          socketRef.current.off(event, callback as any);
        }
      };
    },
    []
  );

  // イベント送信
  const emit = useCallback(
    <K extends string>(event: K, data: any) => {
      if (!socketRef.current) return;
      socketRef.current.emit(event, data);
    },
    []
  );

  return {
    socket: socketRef.current,
    on,
    emit,
    isConnected: socketRef.current?.connected ?? false,
  };
}
