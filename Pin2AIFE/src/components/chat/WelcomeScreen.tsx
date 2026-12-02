import { Sparkles, Zap } from 'lucide-react';

interface WelcomeScreenProps {
  onSend: (prompt: string) => void;
  onInsert: (prompt: string) => void;
  onFocus: () => void;
}

export function WelcomeScreen({ onSend, onInsert, onFocus }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center px-4 pt-8 pb-4">
      {/* Promo pill */}
      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] shadow-sm">
        <Zap size={14} className="text-orange-500" />
        <span>Ready to explore something new?</span>
      </div>

      {/* Logo */}
      <div className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white shadow-lg shadow-orange-500/20">
        <Sparkles size={32} />
      </div>

      {/* Heading */}
      <h1 className="mb-2 text-center text-[28px] sm:text-[32px] font-semibold tracking-tight text-[var(--text)]">
        What's on your mind today?
      </h1>
      <p className="mb-8 text-center text-[14px] text-[var(--text-secondary)] max-w-md">
        Ask anything — Pin2AI is powered by Gemini 2.5 Flash and ready to help.
      </p>
    </div>
  );
}
