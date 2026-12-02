import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatMessage, ConnectionStatus, Conversation } from '@/types/chat';
import { ChatSocket } from '@/services/websocket';

const STORAGE_KEY = 'pin2ai_conversations_v1';

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((c) => ({
      ...c,
      messages: c.messages.map((m, idx) => ({
        ...m,
        id: m.id.startsWith('pending-') ? `${m.id}-${idx}-${Math.random().toString(36).slice(2, 6)}` : m.id,
        pending: false,
      })),
    }));
  } catch {
    return [];
  }
}

function saveConversations(conversations: Conversation[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  } catch {
    /* ignore quota errors */
  }
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function titleFromPrompt(prompt: string): string {
  const trimmed = prompt.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0) return 'New Chat';
  return trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed;
}

function isSameDay(a: number, b: number): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export function dateBucket(ts: number): 'today' | 'yesterday' | 'previous' {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  if (isSameDay(ts, now)) return 'today';
  if (isSameDay(ts, now - dayMs)) return 'yesterday';
  return 'previous';
}

export interface UseChatResult {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  activeId: string | null;
  status: ConnectionStatus;
  isWaiting: boolean;
  newChat: () => void;
  selectConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
  sendPrompt: (prompt: string) => void;
  retryLast: () => void;
  reconnect: () => void;
  lastPrompt: string | null;
}

export function useChat(): UseChatResult {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const loaded = loadConversations();
    return loaded.length > 0 ? loaded[0].id : null;
  });
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [isWaiting, setIsWaiting] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);

  const pendingRef = useRef<{ conversationId: string; messageId: string; prompt: string } | null>(null);
  const socketRef = useRef<ChatSocket | null>(null);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const upsertMessage = useCallback(
    (conversationId: string, message: ChatMessage) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, message], updatedAt: Date.now() }
            : c
        )
      );
    },
    []
  );

  const updateMessageContent = useCallback(
    (conversationId: string, messageId: string, content: string, opts?: { role?: ChatMessage['role']; clearPending?: boolean }) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId
                    ? {
                        ...m,
                        content,
                        role: opts?.role ?? m.role,
                        pending: opts?.clearPending ? false : m.pending,
                      }
                    : m
                ),
                updatedAt: Date.now(),
              }
            : c
        )
      );
    },
    []
  );

  // Initialize socket
  useEffect(() => {
    const socket = new ChatSocket({
      onOpen: () => setStatus('connected'),
      onClose: () => setStatus('disconnected'),
      onError: () => setStatus('error'),
      onMessage: (text) => {
        const pending = pendingRef.current;
        if (!pending) return;
        updateMessageContent(pending.conversationId, pending.messageId, text, {
          role: 'assistant',
          clearPending: true,
        });
        pendingRef.current = null;
        setIsWaiting(false);
      },
      onRawError: (message) => {
        const pending = pendingRef.current;
        if (!pending) return;
        updateMessageContent(pending.conversationId, pending.messageId, message, {
          role: 'error',
          clearPending: true,
        });
        pendingRef.current = null;
        setIsWaiting(false);
      },
    });
    socketRef.current = socket;
    socket.connect();

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [updateMessageContent]);

  const sendPrompt = useCallback(
    (prompt: string) => {
      const text = prompt.trim();
      if (text.length === 0 || isWaiting) return;

      let convId = activeId;
      const now = Date.now();

      setConversations((prev) => {
        if (!convId || !prev.some((c) => c.id === convId)) {
          convId = makeId();
          const newConv: Conversation = {
            id: convId,
            title: titleFromPrompt(text),
            createdAt: now,
            updatedAt: now,
            messages: [],
          };
          setActiveId(convId);
          return [newConv, ...prev];
        }
        // Update title if first message
        return prev.map((c) => {
          if (c.id === convId && c.messages.length === 0) {
            return { ...c, title: titleFromPrompt(text) };
          }
          return c;
        });
      });

      const userMsg: ChatMessage = {
        id: makeId(),
        conversationId: convId!,
        role: 'user',
        content: text,
        createdAt: now,
      };
      upsertMessage(convId!, userMsg);

      const assistantMsgId = makeId();
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        conversationId: convId!,
        role: 'assistant',
        content: '',
        createdAt: now + 1,
        pending: true,
      };
      upsertMessage(convId!, assistantMsg);

      pendingRef.current = { conversationId: convId!, messageId: assistantMsgId, prompt: text };
      setLastPrompt(text);
      setIsWaiting(true);

      const socket = socketRef.current;
      if (!socket || !socket.send(text)) {
        updateMessageContent(convId!, assistantMsgId, 'Could not reach the server. Please check that the backend is running and try again.', {
          role: 'error',
          clearPending: true,
        });
        pendingRef.current = null;
        setIsWaiting(false);
      }
    },
    [activeId, isWaiting, upsertMessage, updateMessageContent]
  );

  const retryLast = useCallback(() => {
    if (!lastPrompt) return;
    sendPrompt(lastPrompt);
  }, [lastPrompt, sendPrompt]);

  const newChat = useCallback(() => {
    setActiveId(null);
    setLastPrompt(null);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const renameConversation = useCallback((id: string, title: string) => {
    const clean = title.trim();
    if (clean.length === 0) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: clean.length > 42 ? `${clean.slice(0, 42)}…` : clean } : c))
    );
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) setActiveId(null);
    },
    [activeId]
  );

  const reconnect = useCallback(() => {
    socketRef.current?.reconnect();
  }, []);

  const activeConversation = activeId ? conversations.find((c) => c.id === activeId) ?? null : null;

  return {
    conversations,
    activeConversation,
    activeId,
    status,
    isWaiting,
    newChat,
    selectConversation,
    renameConversation,
    deleteConversation,
    sendPrompt,
    retryLast,
    reconnect,
    lastPrompt,
  };
}
