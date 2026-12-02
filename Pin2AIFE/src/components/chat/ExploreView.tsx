import { Compass, Search } from 'lucide-react';
import { useState } from 'react';

const PROMPT_IDEAS = [
  { category: 'Writing', title: 'Write a blog intro', prompt: 'Write an engaging introduction for a blog post about the benefits of remote work.' },
  { category: 'Writing', title: 'Story starter', prompt: 'Start a short story about a lighthouse keeper who discovers a message in a bottle.' },
  { category: 'Coding', title: 'Explain a concept', prompt: 'Explain how JavaScript closures work with a simple example.' },
  { category: 'Coding', title: 'Code review tips', prompt: 'What are the most important things to look for during a code review?' },
  { category: 'Learning', title: 'Summarize a topic', prompt: 'Give me a concise overview of how the solar system formed.' },
  { category: 'Learning', title: 'Learn a language', prompt: 'Teach me 10 useful Japanese phrases for travelers with pronunciation.' },
  { category: 'Productivity', title: 'Plan my day', prompt: 'Help me plan a productive workday with 3 deep-work blocks and breaks.' },
  { category: 'Productivity', title: 'Email draft', prompt: 'Draft a polite follow-up email to a client who has not responded in a week.' },
  { category: 'Creative', title: 'Brainstorm names', prompt: 'Brainstorm 10 creative names for a coffee shop that specializes in matcha drinks.' },
];

interface ExploreViewProps {
  onUsePrompt: (prompt: string) => void;
}

export function ExploreView({ onUsePrompt }: ExploreViewProps) {
  const [query, setQuery] = useState('');
  const filtered = PROMPT_IDEAS.filter((p) =>
    query.length === 0
      ? true
      : p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.prompt.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="h-full overflow-y-auto chat-scroll">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white">
            <Compass size={20} />
          </div>
          <div>
            <h1 className="text-[22px] font-semibold text-[var(--text)]">Explore Prompts</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">Discover prompts to spark your next conversation.</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts…"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-[14px] text-[var(--text)] outline-none focus:border-orange-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((idea) => (
            <button
              key={idea.title}
              onClick={() => onUsePrompt(idea.prompt)}
              className="group flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-500">
                {idea.category}
              </span>
              <span className="text-[15px] font-semibold text-[var(--text)]">{idea.title}</span>
              <span className="text-[13px] leading-relaxed text-[var(--text-secondary)] line-clamp-3">
                {idea.prompt}
              </span>
            </button>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-[var(--text-secondary)]">No prompts match your search.</div>
        )}
      </div>
    </div>
  );
}

