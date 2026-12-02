import { Sparkles, BookOpen, Lightbulb } from 'lucide-react';

interface SuggestionCardProps {
  icon: typeof BookOpen;
  title: string;
  description: string;
  onClick: () => void;
}

export function SuggestionCard({ icon: Icon, title, description, onClick }: SuggestionCardProps) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-orange-400/40"
    >
      <div className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--border)] bg-[var(--hover)] text-orange-500 transition-colors group-hover:border-orange-300 group-hover:text-orange-600">
        <Icon size={20} />
      </div>
      <div>
        <h3 className="text-[15px] font-semibold text-[var(--text)]">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">{description}</p>
      </div>
    </button>
  );
}

export interface SuggestionDef {
  icon: typeof BookOpen;
  title: string;
  description: string;
  prompt: string;
  insertOnly?: boolean;
}

export const SUGGESTIONS: SuggestionDef[] = [
  {
    icon: BookOpen,
    title: 'Quick Digest',
    description: 'Skip the long reads—get straight to the key points.',
    prompt: 'Please summarize the following content into key bullet points:\n\n',
    insertOnly: true,
  },
  {
    icon: Sparkles,
    title: 'Write with Ease',
    description: 'From blogs to stories, let ideas flow effortlessly.',
    prompt: 'Help me write about: ',
    insertOnly: true,
  },
  {
    icon: Lightbulb,
    title: 'Ask & Know',
    description: 'Your questions answered, anytime, anywhere.',
    prompt: '',
  },
];
