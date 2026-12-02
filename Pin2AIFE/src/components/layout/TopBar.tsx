import { useState } from 'react';
import { ChevronDown, Search, Share2, Sun, Moon, Menu } from 'lucide-react';
import type { ConnectionStatus, ThemeMode } from '@/types/chat';

interface TopBarProps {
  status: ConnectionStatus;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onShare: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileSidebar: () => void;
}

export function TopBar({
  status,
  theme,
  onToggleTheme,
  onShare,
  searchQuery,
  onSearchChange,
  onOpenMobileSidebar,
}: TopBarProps) {
  const [modelOpen, setModelOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const statusColor =
    status === 'connected'
      ? 'bg-emerald-500'
      : status === 'connecting'
      ? 'bg-amber-500 animate-pulse'
      : status === 'error'
      ? 'bg-red-500'
      : 'bg-neutral-400';

  const statusLabel =
    status === 'connected'
      ? 'Connected'
      : status === 'connecting'
      ? 'Connecting…'
      : status === 'error'
      ? 'Connection error'
      : 'Disconnected';

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4">
      <button
        onClick={onOpenMobileSidebar}
        className="lg:hidden p-2 rounded-lg hover:bg-[var(--hover)] text-[var(--text-secondary)]"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Model selector */}
      <div className="relative">
        <button
          onClick={() => setModelOpen((v) => !v)}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--hover)] transition-colors"
        >
          <div className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white">
            <span className="text-[11px] font-bold">P</span>
          </div>
          <span>Pin2AI 2.5</span>
          <ChevronDown size={14} className="opacity-50" />
        </button>
        {modelOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setModelOpen(false)} />
            <div className="absolute left-0 top-full mt-1 z-20 w-64 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg p-2">
              <div className="px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white">
                    <span className="text-xs font-bold">P</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[var(--text)]">Pin2AI 2.5</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">Gemini 2.5 Flash</div>
                  </div>
                </div>
              </div>
              <div className="mt-1 border-t border-[var(--border)] pt-1 text-[12px] text-[var(--text-secondary)] px-3 py-2">
                This workspace uses Gemini 2.5 Flash. Model switching is not available with the current backend.
              </div>
            </div>
          </>
        )}
      </div>

      {/* Connection status */}
      <div className="hidden sm:flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]">
        <span className={`h-2 w-2 rounded-full ${statusColor}`} />
        <span>{statusLabel}</span>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Search */}
        <div className="relative">
          {searchOpen ? (
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onBlur={() => {
                if (searchQuery.length === 0) setSearchOpen(false);
              }}
              placeholder="Search conversations…"
              className="w-48 sm:w-64 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)] outline-none focus:border-orange-400"
            />
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg hover:bg-[var(--hover)] text-[var(--text-secondary)] transition-colors"
              aria-label="Search"
            >
              <Search size={18} />
            </button>
          )}
        </div>

        <button
          onClick={onShare}
          className="hidden sm:flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--hover)] transition-colors"
        >
          <Share2 size={16} />
          <span>Share</span>
        </button>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg hover:bg-[var(--hover)] text-[var(--text-secondary)] transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>
    </header>
  );
}
