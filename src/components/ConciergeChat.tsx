import { useEffect, useRef, useState, type FormEvent, type JSX } from 'react';
import {
  ArrowUp,
  Camera,
  ChevronDown,
  MessageSquare,
  Sparkles,
  Video,
} from 'lucide-react';
import { BRAND_INFO } from '../data/cleaningData';
import type { ConsultationMethod } from '../types/cleaning';
import { isApiAvailable } from '../utils/api';

interface ChatMessage {
  id: string;
  sender: 'concierge' | 'user';
  text: string;
  timestamp: string;
  action?: {
    label: string;
    method: ConsultationMethod;
  };
}

interface ConciergeChatProps {
  onStartConsultation: (method: ConsultationMethod) => void;
}

function formatNow(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildLocalReply(input: string): {
  text: string;
  action?: { label: string; method: ConsultationMethod };
} {
  const lower = input.toLowerCase();

  if (
    lower.includes('video') ||
    lower.includes('facetime') ||
    lower.includes('zoom') ||
    lower.includes('call')
  ) {
    return {
      text: 'Our 10-minute Live Video Walkthrough works via FaceTime, Zoom, Google Meet, or WhatsApp—ideal if you are traveling or short on time.',
      action: { label: 'Book Live Video Call', method: 'video-call' },
    };
  }

  if (
    lower.includes('photo') ||
    lower.includes('picture') ||
    lower.includes('upload') ||
    lower.includes('image')
  ) {
    return {
      text: 'Upload a few photos of your kitchen, primary bath, flooring, and lanai—our Naples desk sends your exact flat monthly rate the same day.',
      action: { label: 'Open Photo Upload Tool', method: 'photo-quote' },
    };
  }

  if (
    lower.includes('price') ||
    lower.includes('tier') ||
    lower.includes('plan') ||
    lower.includes('cost')
  ) {
    return {
      text: 'Three flat-rate monthly plans: Coastal Breeze ($480/mo, bi-weekly), Gulf Estate ($890/mo, weekly — most popular), and Sanctuary Reserve ($1,650/mo, twice-weekly). $0 due today.',
      action: { label: 'Start Video Or Photo Quote', method: 'video-call' },
    };
  }

  if (
    lower.includes('snowbird') ||
    lower.includes('pause') ||
    lower.includes('summer')
  ) {
    return {
      text: "Pause or switch to bi-weekly absentee check-ins anytime with 7 days' notice—zero penalties. Text us your flight into RSW for a full pre-arrival reset.",
      action: { label: 'Book 10-Min Video Call', method: 'video-call' },
    };
  }

  return {
    text: `Happy to help! You can also call our Naples desk at ${BRAND_INFO.phone}, hop on a quick 10-min video call, or upload a few room photos for a same-day quote.`,
    action: { label: 'Submit Home Photos', method: 'photo-quote' },
  };
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    sender: 'concierge',
    timestamp: 'Just now',
    text: 'Hi! Welcome to Gulfstone & Linen. Want a fast quote via live video call or home photos, or have a question about our 3 monthly plans?',
  },
];

export function ConciergeChat({
  onStartConsultation,
}: ConciergeChatProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isTyping, setIsTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isTyping, isOpen]);

  async function sendMessage(userText: string): Promise<void> {
    const now = Date.now();
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${now}`,
        sender: 'user',
        timestamp: formatNow(),
        text: userText,
      },
    ]);
    setIsTyping(true);

    let replyText = '';
    let replyAction: ChatMessage['action'] | undefined;

    if (isApiAvailable()) {
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            reply?: string;
            suggestedMethod?: ConsultationMethod;
          };
          if (data.reply) {
            replyText = data.reply;
            if (data.suggestedMethod === 'video-call') {
              replyAction = { label: 'Book Live Video Call', method: 'video-call' };
            } else if (data.suggestedMethod === 'photo-quote') {
              replyAction = { label: 'Open Photo Upload Tool', method: 'photo-quote' };
            }
          }
        }
      } catch {
        // Fall through to local response when backend is offline
      }
    }

    if (!replyText) {
      await new Promise((resolve) => setTimeout(resolve, 320));
      const fallback = buildLocalReply(userText);
      replyText = fallback.text;
      replyAction = fallback.action;
    }

    setIsTyping(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        sender: 'concierge',
        timestamp: formatNow(),
        text: replyText,
        action: replyAction,
      },
    ]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isTyping) return;
    setDraft('');
    void sendMessage(trimmed);
  }

  function handleJumpToMethod(method: ConsultationMethod): void {
    setIsOpen(false);
    onStartConsultation(method);
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          data-testid="concierge-chat-panel"
          role="dialog"
          aria-label="Gulfstone Concierge Messenger"
          className="animate-panel-in mb-4 flex h-[32rem] max-h-[calc(100vh-6.5rem)] w-[min(calc(100vw-2.5rem),23.5rem)] flex-col overflow-hidden rounded-[20px] border border-black/10 bg-white shadow-[0_20px_60px_-15px_rgba(15,36,48,0.28)]"
        >
          {/* Intercom-style Clean Header */}
          <div className="flex items-center justify-between gap-3 border-b border-black/8 bg-white px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald text-white shadow-xs">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-white"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {BRAND_INFO.name}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  Concierge · Replies in ~2 min
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close concierge chat"
              data-testid="concierge-chat-close"
              onClick={() => setIsOpen(false)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-black/5 hover:text-ink cursor-pointer"
            >
              <ChevronDown className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAFAFA] px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === 'user'
                    ? 'flex flex-col items-end gap-1'
                    : 'flex items-end gap-2'
                }
              >
                {msg.sender === 'concierge' && (
                  <div className="mb-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald/12 text-emerald">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={
                    msg.sender === 'user'
                      ? 'flex max-w-[82%] flex-col items-end gap-1'
                      : 'flex max-w-[84%] flex-col items-start gap-1.5'
                  }
                >
                  <div
                    className={
                      msg.sender === 'user'
                        ? 'rounded-2xl rounded-br-md bg-emerald px-3.5 py-2.5 text-[13px] leading-relaxed text-white shadow-2xs'
                        : 'rounded-2xl rounded-bl-md border border-black/6 bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-ink shadow-2xs'
                    }
                  >
                    {msg.text}
                  </div>

                  {msg.action && (
                    <button
                      type="button"
                      onClick={() => handleJumpToMethod(msg.action!.method)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald cursor-pointer"
                    >
                      <span>{msg.action.label}</span>
                    </button>
                  )}

                  <span className="px-1 text-[10px] font-medium text-ink-muted/75">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Clean In-Thread Quick Suggestions (shown before user types) */}
            {messages.length === 1 && !isTyping && (
              <div className="flex flex-wrap gap-2 pl-9 pt-1">
                <button
                  type="button"
                  data-testid="chat-quick-video"
                  onClick={() => handleJumpToMethod('video-call')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald/25 bg-white px-3 py-1.5 text-xs font-medium text-emerald shadow-2xs transition-colors hover:border-emerald hover:bg-emerald hover:text-white cursor-pointer"
                >
                  <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Book Video Call</span>
                </button>
                <button
                  type="button"
                  data-testid="chat-quick-photos"
                  onClick={() => handleJumpToMethod('photo-quote')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald/25 bg-white px-3 py-1.5 text-xs font-medium text-emerald shadow-2xs transition-colors hover:border-emerald hover:bg-emerald hover:text-white cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Home Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => void sendMessage('Compare the 3 monthly plans')}
                  className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-2xs transition-colors hover:border-emerald hover:text-emerald cursor-pointer"
                >
                  Compare 3 Plans
                </button>
              </div>
            )}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald/12 text-emerald">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div className="inline-flex items-center gap-1 rounded-2xl border border-black/6 bg-white px-3.5 py-2.5 shadow-2xs">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted/60 [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted/60 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted/60" />
                </div>
              </div>
            )}

            <div ref={feedEndRef} />
          </div>

          {/* Modern Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-black/8 bg-white p-3"
          >
            <div className="flex items-center gap-2 rounded-full border border-black/12 bg-[#FAFAFA] py-1.5 pr-1.5 pl-4 transition-colors focus-within:border-emerald focus-within:bg-white">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                aria-label="Message Gulfstone Concierge"
                data-testid="concierge-chat-input"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-muted/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isTyping}
                aria-label="Send message"
                data-testid="concierge-chat-send"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald text-white transition-all hover:bg-emerald-hover disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Industry-Standard 56px Circular Messenger Launcher */}
      <button
        type="button"
        data-testid="concierge-chat-toggle"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close concierge chat' : 'Open concierge chat'}
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald text-white shadow-[0_8px_28px_rgba(15,36,48,0.28)] transition-all duration-200 hover:scale-105 hover:bg-emerald-hover active:scale-95 cursor-pointer"
      >
        {isOpen ? (
          <ChevronDown className="h-6 w-6" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-6 w-6" aria-hidden="true" />
        )}
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#10B981]" />
          </span>
        )}
      </button>
    </div>
  );
}
