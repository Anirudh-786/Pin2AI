import type { ConnectionStatus } from '@/types/chat';

const DEFAULT_WS_URL = 'ws://localhost:8080/chat';

function getWsUrl(): string {
  const envUrl = import.meta.env.VITE_WS_URL as string | undefined;
  return envUrl && envUrl.length > 0 ? envUrl : DEFAULT_WS_URL;
}

interface GeminiPart {
  text?: string;
}

interface GeminiContent {
  parts?: GeminiPart[];
}

interface GeminiCandidate {
  content?: GeminiContent;
  finishReason?: string;
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    message?: string;
    code?: number;
    status?: string;
  };
}

interface ChatSocketHandlers {
  onOpen: () => void;
  onClose: (event: CloseEvent) => void;
  onError: (event: Event) => void;
  onMessage: (text: string) => void;
  onRawError: (message: string) => void;
}

export class ChatSocket {
  private socket: WebSocket | null = null;
  private url: string;
  private handlers: ChatSocketHandlers;
  public status: ConnectionStatus = 'disconnected';

  constructor(handlers: ChatSocketHandlers) {
    this.url = getWsUrl();
    this.handlers = handlers;
  }

  connect() {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this.status = 'connecting';
    try {
      this.socket = new WebSocket(this.url);
    } catch (err) {
      this.status = 'error';
      this.handlers.onRawError(`Failed to open connection: ${(err as Error).message}`);
      return;
    }

    this.socket.onopen = () => {
      this.status = 'connected';
      this.handlers.onOpen();
    };

    this.socket.onclose = (event) => {
      this.status = 'disconnected';
      this.handlers.onClose(event);
    };

    this.socket.onerror = (event) => {
      this.status = 'error';
      this.handlers.onError(event);
    };

    this.socket.onmessage = (event) => {
      this.handleRawMessage(event.data);
    };
  }

  private handleRawMessage(raw: unknown) {
    let dataStr: string;
    if (typeof raw === 'string') {
      dataStr = raw;
    } else if (raw instanceof Blob) {
      raw.text().then((t) => this.handleRawMessage(t)).catch(() => this.handlers.onRawError('Could not read message'));
      return;
    } else {
      dataStr = String(raw);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(dataStr);
    } catch {
      // Plain text response
      const trimmed = dataStr.trim();
      if (trimmed === 'pong') return;
      if (trimmed.length > 0) {
        this.handlers.onMessage(trimmed);
      } else {
        this.handlers.onRawError('Received an empty response.');
      }
      return;
    }

    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;

      // 1. Error object or string
      if (obj.error) {
        const errObj = obj.error as Record<string, unknown> | string;
        const errorMsg =
          typeof errObj === 'string'
            ? errObj
            : (typeof errObj.message === 'string' ? errObj.message : JSON.stringify(errObj));
        this.handlers.onRawError(errorMsg);
        return;
      }

      // 2. Ollama response structure: { "response": "..." }
      if (typeof obj.response === 'string') {
        const text = obj.response.trim();
        if (text.length > 0) {
          this.handlers.onMessage(text);
          return;
        }
      }

      // 3. Chat completion structure: { "message": { "content": "..." } }
      if (obj.message && typeof obj.message === 'object') {
        const msgObj = obj.message as Record<string, unknown>;
        if (typeof msgObj.content === 'string' && msgObj.content.trim().length > 0) {
          this.handlers.onMessage(msgObj.content.trim());
          return;
        }
      }

      // 4. Gemini structure: candidates[0].content.parts
      if (obj.promptFeedback && typeof obj.promptFeedback === 'object') {
        const fb = obj.promptFeedback as Record<string, unknown>;
        if (fb.blockReason) {
          this.handlers.onRawError(`Request blocked: ${String(fb.blockReason)}`);
          return;
        }
      }

      if (Array.isArray(obj.candidates) && obj.candidates.length > 0) {
        const candidate = obj.candidates[0] as {
          content?: { parts?: Array<{ text?: string }> };
          finishReason?: string;
        };
        const parts = candidate?.content?.parts;
        if (Array.isArray(parts) && parts.length > 0) {
          const text = parts
            .map((p) => p.text || '')
            .join('')
            .trim();
          if (text.length > 0) {
            this.handlers.onMessage(text);
            return;
          }
        }
        if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
          this.handlers.onRawError(`Generation halted: ${candidate.finishReason}`);
          return;
        }
        this.handlers.onRawError('The model returned no generated text.');
        return;
      }

      // 5. Fallback text or content property
      if (typeof obj.text === 'string' && obj.text.trim().length > 0) {
        this.handlers.onMessage(obj.text.trim());
        return;
      }
      if (typeof obj.content === 'string' && obj.content.trim().length > 0) {
        this.handlers.onMessage(obj.content.trim());
        return;
      }
    }

    // Unknown JSON structure — surface a readable error instead of dumping JSON
    this.handlers.onRawError('Received an unexpected response format from the server.');
  }

  send(prompt: string): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }
    try {
      this.socket.send(prompt);
      return true;
    } catch {
      return false;
    }
  }

  reconnect() {
    this.close();
    this.connect();
  }

  close() {
    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onclose = null;
      this.socket.onerror = null;
      this.socket.onmessage = null;
      try {
        this.socket.close();
      } catch {
        /* ignore */
      }
      this.socket = null;
    }
    this.status = 'disconnected';
  }
}
