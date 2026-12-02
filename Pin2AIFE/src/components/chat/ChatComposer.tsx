import { useRef, useEffect, useState } from 'react';
import { ArrowUp, Search, Microscope, Lightbulb, Paperclip } from 'lucide-react';

interface ChatComposerProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  deeperResearch: boolean;
  onToggleDeeperResearch: () => void;
  focusSignal: number;
  insertSignal: number;
  insertText: string;
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  disabled,
  deeperResearch,
  onToggleDeeperResearch,
  focusSignal,
  insertSignal,
  insertText,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (focusSignal > 0) {
      textareaRef.current?.focus();
    }
  }, [focusSignal]);

  useEffect(() => {
    if (insertSignal > 0 && insertText.length > 0) {
      onChange(insertText);
      setTimeout(() => {
        textareaRef.current?.focus();
        const len = insertText.length;
        textareaRef.current?.setSelectionRange(len, len);
      }, 0);
    }
  }, [insertSignal, insertText, onChange]);

  const autoGrow = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  useEffect(autoGrow, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim().length > 0) onSubmit();
    }
  };

  return (
    <div
      className={`mx-auto w-full max-w-[900px] rounded-2xl border bg-[var(--surface)] transition-all ${
        focused
          ? 'border-orange-400 shadow-[0_2px_24px_rgba(255,132,46,0.08)]'
          : 'border-[var(--border)] shadow-sm'
      }`}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Ask Pin2AI anything..."
        rows={1}
        className="w-full resize-none bg-transparent px-4 pt-4 text-[15px] leading-relaxed text-[var(--text)] placeholder:text-[var(--text-secondary)] outline-none max-h-[200px]"
        style={{ minHeight: '52px' }}
      />

      <div className="flex items-center gap-2 px-3 pb-3 pt-1">
        {/* Bottom-left tools */}
        <button
          onClick={onToggleDeeperResearch}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
            deeperResearch
              ? 'border-orange-400 bg-orange-50 text-orange-600 dark:bg-orange-500/10'
              : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-orange-300 hover:text-orange-500'
          }`}
          title="Adds a research-focused instruction to your prompt"
        >
          <Microscope size={15} />
          <span className="hidden sm:inline">Deeper Research</span>
        </button>

        <button
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--hover)] transition-colors"
          title="Coming soon"
          disabled
        >
          <Paperclip size={17} className="opacity-40" />
        </button>

        <button
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--hover)] transition-colors"
          title="Prompt tools"
          onClick={() => {
            textareaRef.current?.focus();
          }}
        >
          <Lightbulb size={17} />
        </button>

        <button
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--hover)] transition-colors"
          title="Search (in conversation)"
          disabled
        >
          <Search size={17} className="opacity-40" />
        </button>

        <div className="ml-auto">
          <button
            onClick={onSubmit}
            disabled={disabled || value.trim().length === 0}
            className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white transition-all hover:brightness-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100"
            aria-label="Send message"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
