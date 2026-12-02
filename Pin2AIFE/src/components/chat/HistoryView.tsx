import { History, Library as LibraryIcon, MessageSquare, Trash2, Search } from 'lucide-react';
import { useState } from 'react';
import type { Conversation } from '@/types/chat';
import { dateBucket } from '@/hooks/useChat';

interface HistoryViewProps {
  conversations: Conversation[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  title: string;
  icon: 'history' | 'library';
  emptyText: string;
}

export function HistoryView({ conversations, onSelect, onDelete, title, icon, emptyText }: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const Icon = icon === 'history' ? History : LibraryIcon;

  const filtered = conversations.filter((c) =>
    query.length === 0 ? true : c.title.toLowerCase().includes(query.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => b.updatedAt - a.updatedAt);
  const groups = {
    today: sorted.filter((c) => dateBucket(c.updatedAt) === 'today'),
    yesterday: sorted.filter((c) => dateBucket(c.updatedAt) === 'yesterday'),
    previous: sorted.filter((c) => dateBucket(c.updatedAt) === 'previous'),
  };

  const renderGroup = (label: string, items: Conversation[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-6">
        <div className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          {label}
        </div>
        <div className="space-y-2">
          {items.map((c) => (
            <div
              key={c.id}
              className="group flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-orange-300 cursor-pointer"
              onClick={() => onSelect(c.id)}
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--hover)] text-[var(--text-secondary)]">
                <MessageSquare size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium text-[var(--text)]">{c.title}</div>
                <div className="text-[12px] text-[var(--text-secondary)]">
                  {c.messages.length} message{c.messages.length !== 1 ? 's' : ''} ·{' '}
                  {new Date(c.updatedAt).toLocaleString()}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(c.id);
                }}
                className="p-2 rounded-lg text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all"
                aria-label="Delete conversation"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto chat-scroll">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white">
            <Icon size={20} />
          </div>
          <div>
            <h1 className="text-[22px] font-semibold text-[var(--text)]">{title}</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">
              {conversations.length} conversation{conversations.length !== 1 ? 's' : ''} stored locally in your browser.
            </p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}…`}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-[14px] text-[var(--text)] outline-none focus:border-orange-400"
          />
        </div>

        {conversations.length === 0 ? (
          <div className="text-center py-16 text-[var(--text-secondary)]">{emptyText}</div>
        ) : (
          <>
            {renderGroup('Today', groups.today)}
            {renderGroup('Yesterday', groups.yesterday)}
            {renderGroup('Previous', groups.previous)}
          </>
        )}
      </div>
    </div>
  );
}

