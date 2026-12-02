import { useState, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import type { Conversation, ConnectionStatus, ViewMode, ThemeMode } from '@/types/chat';

interface AppShellProps {
  children: ReactNode;
  conversations: Conversation[];
  activeId: string | null;
  view: ViewMode;
  onSelectView: (v: ViewMode) => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  status: ConnectionStatus;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onShare: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function AppShell(props: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-[#0d0d0d] overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          conversations={props.conversations}
          activeId={props.activeId}
          view={props.view}
          onSelectView={props.onSelectView}
          onNewChat={props.onNewChat}
          onSelectConversation={props.onSelectConversation}
          onRename={props.onRename}
          onDelete={props.onDelete}
        />
      </div>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full animate-[slideIn_0.2s_ease-out]">
            <Sidebar
              collapsed={false}
              onToggleCollapse={() => {}}
              conversations={props.conversations}
              activeId={props.activeId}
              view={props.view}
              onSelectView={props.onSelectView}
              onNewChat={props.onNewChat}
              onSelectConversation={props.onSelectConversation}
              onRename={props.onRename}
              onDelete={props.onDelete}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        <TopBar
          status={props.status}
          theme={props.theme}
          onToggleTheme={props.onToggleTheme}
          onShare={props.onShare}
          searchQuery={props.searchQuery}
          onSearchChange={props.onSearchChange}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-hidden bg-[var(--bg)]">{props.children}</main>
      </div>
    </div>
  );
}
