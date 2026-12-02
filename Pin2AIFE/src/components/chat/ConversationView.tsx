import { useEffect, useRef } from 'react';
import { ChatMessage } from './ChatMessage';
import { ChatComposer } from './ChatComposer';
import { WelcomeScreen } from './WelcomeScreen';
import { SuggestionCard, SUGGESTIONS } from './SuggestionCard';
import type { ChatMessage as ChatMessageType, ConnectionStatus } from '@/types/chat';

interface ConversationViewProps {
  messages: ChatMessageType[];
  isWaiting: boolean;
  status: ConnectionStatus;
  composerValue: string;
  onComposerChange: (v: string) => void;
  onSubmit: () => void;
  onRetry: () => void;
  deeperResearch: boolean;
  onToggleDeeperResearch: () => void;
  showWelcome: boolean;
  onSuggestion: (prompt: string, insertOnly?: boolean) => void;
  focusSignal: number;
  insertSignal: number;
  insertText: string;
}

export function ConversationView({
  messages,
  isWaiting,
  composerValue,
  onComposerChange,
  onSubmit,
  onRetry,
  deeperResearch,
  onToggleDeeperResearch,
  showWelcome,
  onSuggestion,
  focusSignal,
  insertSignal,
  insertText,
}: ConversationViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto chat-scroll">
        {showWelcome ? (
          <div className="mx-auto w-full max-w-[900px] px-4">
            <WelcomeScreen
              onSend={(p) => onSuggestion(p, false)}
              onInsert={(p) => onSuggestion(p, true)}
              onFocus={() => {}}
            />
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[820px] px-4 py-6 space-y-6">
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} onRetry={m.role === 'error' ? onRetry : undefined} />
            ))}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Composer docked at bottom */}
      <div className="shrink-0 px-4 pb-4 pt-2 bg-[var(--bg)]">
        {showWelcome && (
          <div className="mx-auto w-full max-w-[900px] grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {SUGGESTIONS.map((s) => (
              <SuggestionCard
                key={s.title}
                icon={s.icon}
                title={s.title}
                description={s.description}
                onClick={() => onSuggestion(s.prompt, s.insertOnly)}
              />
            ))}
          </div>
        )}
        <ChatComposer
          value={composerValue}
          onChange={onComposerChange}
          onSubmit={onSubmit}
          disabled={isWaiting}
          deeperResearch={deeperResearch}
          onToggleDeeperResearch={onToggleDeeperResearch}
          focusSignal={focusSignal}
          insertSignal={insertSignal}
          insertText={insertText}
        />
        <div className="mx-auto w-full max-w-[900px] mt-2 text-center text-[11px] text-[var(--text-secondary)]">
          Pin2AI can make mistakes. Verify important information.
        </div>
      </div>
    </div>
  );
}

