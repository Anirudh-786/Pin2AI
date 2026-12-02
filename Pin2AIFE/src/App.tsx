import { useState, useCallback } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ConversationView } from '@/components/chat/ConversationView';
import { ExploreView } from '@/components/chat/ExploreView';
import { HistoryView } from '@/components/chat/HistoryView';
import { useChat } from '@/hooks/useChat';
import type { ThemeMode, ViewMode } from '@/types/chat';

const THEME_KEY = 'pin2ai_theme';

function loadTheme(): ThemeMode {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {
    /* ignore */
  }
  return 'light';
}

function App() {
  const chat = useChat();
  const [view, setView] = useState<ViewMode>('home');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [composerValue, setComposerValue] = useState('');
  const [deeperResearch, setDeeperResearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);
  const [insertSignal, setInsertSignal] = useState(0);
  const [insertText, setInsertText] = useState('');
  const [shareToast, setShareToast] = useState(false);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const filteredConversations =
    searchQuery.length > 0
      ? chat.conversations.filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
      : chat.conversations;

  const showWelcome = !chat.activeConversation || chat.activeConversation.messages.length === 0;

  const handleSubmit = useCallback(() => {
    const prompt = composerValue.trim();
    if (prompt.length === 0 || chat.isWaiting) return;

    const finalPrompt = deeperResearch
      ? `${prompt}\n\n(Please provide a thorough, well-researched answer with detailed reasoning and cite key considerations.)`
      : prompt;

    chat.sendPrompt(finalPrompt);
    setComposerValue('');
  }, [composerValue, chat, deeperResearch]);

  const handleSuggestion = useCallback(
    (prompt: string, insertOnly?: boolean) => {
      if (insertOnly) {
        setInsertText(prompt);
        setInsertSignal((n) => n + 1);
      } else if (prompt.trim().length > 0) {
        chat.sendPrompt(prompt);
      } else {
        setFocusSignal((n) => n + 1);
      }
    },
    [chat]
  );

  const handleShare = useCallback(() => {
    if (!chat.activeConversation || chat.activeConversation.messages.length === 0) {
      return;
    }
    const transcript = chat.activeConversation.messages
      .map((m) => {
        if (m.role === 'user') return `You: ${m.content}`;
        if (m.role === 'assistant') return `Pin2AI: ${m.content}`;
        return `Error: ${m.content}`;
      })
      .join('\n\n');

    const shareData = {
      title: `Pin2AI — ${chat.activeConversation.title}`,
      text: transcript,
    };

    if (navigator.share) {
      navigator.share(shareData).catch(() => {
        /* user cancelled */
      });
    } else {
      navigator.clipboard.writeText(transcript).then(() => {
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2500);
      });
    }
  }, [chat.activeConversation]);

  const handleUseExplorePrompt = useCallback(
    (prompt: string) => {
      setView('home');
      chat.newChat();
      setComposerValue(prompt);
      setFocusSignal((n) => n + 1);
    },
    [chat]
  );

  const renderMain = () => {
    if (view === 'explore') {
      return <ExploreView onUsePrompt={handleUseExplorePrompt} />;
    }
    if (view === 'history') {
      return (
        <HistoryView
          conversations={chat.conversations}
          onSelect={(id) => {
            chat.selectConversation(id);
            setView('home');
          }}
          onDelete={chat.deleteConversation}
          title="History"
          icon="history"
          emptyText="No conversations yet. Start chatting to build your history."
        />
      );
    }
    if (view === 'library') {
      return (
        <HistoryView
          conversations={chat.conversations}
          onSelect={(id) => {
            chat.selectConversation(id);
            setView('home');
          }}
          onDelete={chat.deleteConversation}
          title="Library"
          icon="library"
          emptyText="Your saved conversations will appear here. Conversations are stored locally in your browser."
        />
      );
    }
    return (
      <ConversationView
        messages={chat.activeConversation?.messages ?? []}
        isWaiting={chat.isWaiting}
        status={chat.status}
        composerValue={composerValue}
        onComposerChange={setComposerValue}
        onSubmit={handleSubmit}
        onRetry={chat.retryLast}
        deeperResearch={deeperResearch}
        onToggleDeeperResearch={() => setDeeperResearch((v) => !v)}
        showWelcome={showWelcome}
        onSuggestion={handleSuggestion}
        focusSignal={focusSignal}
        insertSignal={insertSignal}
        insertText={insertText}
      />
    );
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <AppShell
        conversations={filteredConversations}
        activeId={chat.activeId}
        view={view}
        onSelectView={setView}
        onNewChat={() => {
          chat.newChat();
          setView('home');
          setComposerValue('');
        }}
        onSelectConversation={chat.selectConversation}
        onRename={chat.renameConversation}
        onDelete={chat.deleteConversation}
        status={chat.status}
        theme={theme}
        onToggleTheme={toggleTheme}
        onShare={handleShare}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        {renderMain()}
      </AppShell>

      {shareToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm text-white shadow-lg">
          Transcript copied to clipboard
        </div>
      )}
    </div>
  );
}

export default App;
