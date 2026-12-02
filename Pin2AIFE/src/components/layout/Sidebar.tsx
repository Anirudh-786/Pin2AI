import { useState } from 'react';
import {
  Sparkles,
  Plus,
  Home,
  Compass,
  Library,
  History,
  Image as ImageIcon,
  Settings,
  PanelLeftClose,
  PanelLeft,
  MessageSquare,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Conversation, ViewMode } from '@/types/chat';
import { dateBucket } from '@/hooks/useChat';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  conversations: Conversation[];
  activeId: string | null;
  view: ViewMode;
  onSelectView: (v: ViewMode) => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onCloseMobile?: () => void;
}

interface NavItem {
  id: ViewMode | 'image';
  label: string;
  icon: typeof Home;
  disabled?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'image', label: 'Image Generator', icon: ImageIcon, disabled: true },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'history', label: 'History', icon: History },
];

function groupConversations(conversations: Conversation[]): { today: Conversation[]; yesterday: Conversation[]; previous: Conversation[] } {
  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
  return {
    today: sorted.filter((c) => dateBucket(c.updatedAt) === 'today'),
    yesterday: sorted.filter((c) => dateBucket(c.updatedAt) === 'yesterday'),
    previous: sorted.filter((c) => dateBucket(c.updatedAt) === 'previous'),
  };
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  conversations,
  activeId,
  view,
  onSelectView,
  onNewChat,
  onSelectConversation,
  onRename,
  onDelete,
  onCloseMobile,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const groups = groupConversations(conversations);

  const startEdit = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditValue(conv.title);
  };

  const commitEdit = () => {
    if (editingId) onRename(editingId, editValue);
    setEditingId(null);
  };

  const handleSelect = (id: string) => {
    onSelectConversation(id);
    onSelectView('home');
    onCloseMobile?.();
  };

  const renderGroup = (label: string, items: Conversation[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {label}
        </div>
        {items.map((conv) => (
          <div
            key={conv.id}
            className={`group mx-2 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm cursor-pointer transition-colors ${
              activeId === conv.id
                ? 'bg-neutral-700/60 text-white'
                : 'text-neutral-300 hover:bg-neutral-700/30'
            }`}
            onClick={() => handleSelect(conv.id)}
          >
            <MessageSquare size={15} className="shrink-0 opacity-60" />
            {editingId === conv.id ? (
              <input
                autoFocus
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit();
                  if (e.key === 'Escape') setEditingId(null);
                }}
                onClick={(e) => e.stopPropagation()}
                className="flex-1 min-w-0 bg-transparent text-white outline-none border-b border-orange-500"
              />
            ) : (
              <span className="flex-1 truncate">{conv.title}</span>
            )}

            {editingId !== conv.id && (
              <div className="hidden group-hover:flex items-center gap-1 opacity-70">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startEdit(conv);
                  }}
                  className="p-1 rounded hover:bg-neutral-600/50"
                  aria-label="Rename"
                >
                  <Pencil size={13} />
                </button>
                {confirmDeleteId === conv.id ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(conv.id);
                      setConfirmDeleteId(null);
                    }}
                    className="p-1 rounded bg-red-500/30 text-red-300"
                    aria-label="Confirm delete"
                  >
                    <Trash2 size={13} />
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(conv.id);
                      setTimeout(() => setConfirmDeleteId(null), 3000);
                    }}
                    className="p-1 rounded hover:bg-neutral-600/50"
                    aria-label="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <aside
      className={`flex h-full flex-col bg-[#1B1B1B] border-r border-neutral-800 transition-[width] duration-200 ${
        collapsed ? 'w-[60px]' : 'w-[245px]'
      }`}
    >
      {/* Brand header */}
      <div className="flex items-center gap-2.5 px-4 h-14 shrink-0">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white shadow-sm">
          <Sparkles size={17} />
        </div>
        {!collapsed && (
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-semibold text-white text-[15px] tracking-tight">Pin2AI</span>
            <span className="text-[11px] font-medium text-orange-400/80">2.5</span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="ml-auto p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-700/50 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      {/* New Chat */}
      <div className="px-3 pb-3">
        <button
          onClick={() => {
            onNewChat();
            onSelectView('home');
            onCloseMobile?.();
          }}
          className={`flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white font-medium text-sm transition-all hover:shadow-[0_0_0_1px_rgba(255,132,46,0.4)] hover:brightness-105 active:scale-[0.98] ${
            collapsed ? 'w-11 h-11 justify-center mx-auto' : 'w-full h-[44px] px-4'
          }`}
        >
          <Plus size={18} className="shrink-0" />
          {!collapsed && <span>New Chat</span>}
        </button>
      </div>

      {/* Navigation */}
      <nav className="px-2 pb-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                onSelectView(item.id as ViewMode);
                onCloseMobile?.();
              }}
              className={`mb-0.5 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                collapsed ? 'justify-center w-11 h-10 mx-auto' : ''
              } ${
                isActive
                  ? 'text-white bg-neutral-700/50 border-l-2 border-orange-500'
                  : item.disabled
                  ? 'text-neutral-600 cursor-not-allowed'
                  : 'text-neutral-300 hover:bg-neutral-700/30 hover:text-white'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={17} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.disabled && (
                <span className="ml-auto text-[10px] text-neutral-600">soon</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Conversation history */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto py-2 sidebar-scroll">
          {conversations.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <div className="text-neutral-600 text-sm">No conversations yet</div>
              <div className="text-neutral-700 text-xs mt-1">Start a new chat to see history</div>
            </div>
          ) : (
            <>
              {renderGroup('Today', groups.today)}
              {renderGroup('Yesterday', groups.yesterday)}
              {renderGroup('Previous', groups.previous)}
            </>
          )}
        </div>
      )}
      {collapsed && <div className="flex-1" />}

      {/* Footer */}
      <div className="shrink-0 border-t border-neutral-800 p-3">
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-neutral-700/60 text-orange-400">
            <Sparkles size={16} />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-medium text-white truncate">Pin2AI Workspace</div>
              <div className="text-[11px] text-neutral-500 truncate">Gemini 2.5 Flash</div>
            </div>
          )}
          {!collapsed && (
            <button
              className="p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-700/50 transition-colors"
              aria-label="Settings"
            >
              <Settings size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
