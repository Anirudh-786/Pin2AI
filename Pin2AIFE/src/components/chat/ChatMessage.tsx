import React, { useState, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, Check, RotateCw, AlertTriangle, Sparkles } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types/chat';

interface ChatMessageProps {
  message: ChatMessageType;
  onRetry?: () => void;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (!node) return '';
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (typeof node === 'object' && node !== null && 'props' in node) {
    const props = (node as { props?: { children?: React.ReactNode } }).props;
    if (props && props.children) {
      return extractText(props.children);
    }
  }
  return '';
}

interface CodeBlockProps {
  children: React.ReactNode;
  className?: string;
}

function CodeBlock({ children, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const langMatch = className?.match(/language-([a-zA-Z0-9_-]+)/);
  const lang = langMatch ? langMatch[1] : (className?.replace(/hljs\s*/g, '').trim() || 'code');

  const copy = () => {
    const raw = extractText(children);
    navigator.clipboard.writeText(raw).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="group relative my-3 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--code-bg)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          {lang}
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

export const ChatMessage = memo(function ChatMessage({ message, onRetry }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isError = message.role === 'error';

  const copyContent = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (isUser) {
    return (
      <div className="flex justify-end px-1">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-orange-500/10 border border-orange-200/50 dark:border-orange-500/20 dark:bg-orange-500/10 px-4 py-3 text-[15px] leading-relaxed text-[var(--text)] whitespace-pre-wrap break-words">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 px-1">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#FF842E] to-[#F2701C] text-white shadow-sm">
        <Sparkles size={16} />
      </div>
      <div className="min-w-0 flex-1">
        {isError ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 p-4">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-500" />
            <div>
              <div className="text-[14px] text-red-700 dark:text-red-300">{message.content}</div>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-1.5 text-[13px] font-medium text-red-600 hover:bg-red-100 dark:border-red-500/30 dark:hover:bg-red-500/10 transition-colors"
                >
                  <RotateCw size={14} />
                  Retry
                </button>
              )}
            </div>
          </div>
        ) : message.pending ? (
          <div className="flex items-center gap-2 py-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400 [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400 [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400" />
            </div>
            <span className="text-[13px] text-[var(--text-secondary)]">Thinking…</span>
          </div>
        ) : (
          <>
            <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:text-[var(--text)] prose-p:text-[var(--text)] prose-p:leading-relaxed prose-a:text-orange-500 prose-strong:text-[var(--text)] prose-code:before:content-none prose-code:after:content-none prose-code:rounded prose-code:bg-[var(--hover)] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[13px] prose-code:font-mono prose-li:text-[var(--text)] prose-ul:my-2 prose-ol:my-2">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  pre: ({ children }) => <>{children}</>,
                  code: ({ className, children, ...props }) => {
                    const isInline = !className && typeof children === 'string' && !children.includes('\n');
                    if (isInline) {
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
            <div className="mt-2 flex items-center gap-1">
              <button
                onClick={copyContent}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-[var(--text-secondary)] hover:bg-[var(--hover)] transition-colors"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
});
