import { motion } from "motion/react";
import { Headset, Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatInput } from "../components/chat/ChatInput";
import { ConversationSidebar } from "../components/chat/ConversationSidebar";
import { HandoffModal } from "../components/chat/HandoffModal";
import { MessageBubble } from "../components/chat/MessageBubble";
import { PresenceOrb } from "../components/chat/PresenceOrb";
import { TypingIndicator } from "../components/chat/TypingIndicator";
import { getConversation, listConversations, streamChat, tempMessage } from "../lib/api";
import { cn } from "../lib/utils";
import type { Message, ConversationSummary } from "../lib/types";

const SUGGESTIONS = [
  "Where is my order?",
  "How do returns work?",
  "What's your shipping time?",
  "Talk to a human",
];

export default function ChatPage() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingConv, setLoadingConv] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [pendingText, setPendingText] = useState("");
  const [error, setError] = useState("");
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const scrollerRef = useRef<HTMLDivElement>(null);

  const refreshConversations = useCallback(async () => {
    try {
      setConversations(await listConversations());
    } catch {
      /* non-critical */
    }
  }, []);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pendingText, streaming]);

  const openConversation = async (id: string) => {
    setActiveId(id);
    setLoadingConv(true);
    setError("");
    try {
      const detail = await getConversation(id);
      setMessages(detail.messages);
    } catch {
      setError("Couldn't load that conversation.");
    } finally {
      setLoadingConv(false);
    }
  };

  const newChat = () => {
    setActiveId(null);
    setMessages([]);
    setError("");
  };

  const send = async (text: string) => {
    if (streaming) return;
    setError("");
    const userMsg = tempMessage(activeId ?? "", "user", text);
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);
    setPendingText("");
    let assistantText = "";
    try {
      await streamChat(
        text,
        activeId,
        (d) => setPendingText((prev) => prev + d),
        (done) => {
          assistantText = done.text;
          setActiveId(done.conversation_id);
          setMessages((prev) => [...prev, tempMessage(done.conversation_id, "assistant", assistantText)]);
          refreshConversations();
        }
      );
    } catch {
      setError("The assistant hit a snag. Please try again.");
      setMessages((prev) => [
        ...prev,
        tempMessage(activeId ?? "", "assistant", "I had a problem reaching my model. Please try again soon."),
      ]);
    } finally {
      setStreaming(false);
      setPendingText("");
    }
  };

  const suggestionClicked = (s: string) => {
    if (s === "Talk to a human") setHandoffOpen(true);
    else send(s);
  };

  const showHero = !activeId && messages.length === 0;
  const activeTitle =
    conversations.find((c) => c.id === activeId)?.title ?? "Support assistant";

  return (
    <div className="aurora relative flex h-full overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-viola/20 blur-[130px] animate-drift-a" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-aqua/10 blur-[150px] animate-drift-b" />

      {/* Sidebar — static on desktop, slide-over on mobile */}
      <aside
        className={cn(
          "glass-deep z-30 fixed inset-y-0 left-0 w-72 border-r border-white/[0.06] transition-transform duration-300 md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute right-3 top-4 rounded-lg p-1.5 text-faint hover:bg-white/[0.06] hover:text-snow md:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
        <ConversationSidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={(id) => {
            openConversation(id);
            setSidebarOpen(false);
          }}
          onNew={() => {
            newChat();
            setSidebarOpen(false);
          }}
          onHandoff={() => {
            setHandoffOpen(true);
            setSidebarOpen(false);
          }}
        />
      </aside>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-ink/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <main className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-mist hover:bg-white/[0.06] hover:text-snow md:hidden"
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>
          <PresenceOrb size={38} pulsing={streaming} ring />
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] font-bold leading-tight">{activeTitle}</p>
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-mist">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  streaming ? "bg-aqua" : "bg-ember"
                )}
              />
              {streaming ? "Nova is thinking…" : "AI support · online"}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setHandoffOpen(true)}
              className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-mist transition-all duration-200 hover:border-aqua/40 hover:text-snow sm:inline-flex"
            >
              <Headset size={14} /> Talk to a human
            </button>
            <button
              onClick={newChat}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-mist transition-all duration-200 hover:border-white/25 hover:text-snow"
            >
              New chat
            </button>
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollerRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto flex h-full w-full max-w-3xl flex-col justify-end">
            {showHero ? (
              <Hero onPick={suggestionClicked} sending={streaming} />
            ) : (
              <div className="space-y-5">
                {messages.map((m) => (
                  <MessageBubble key={m.id} message={m} />
                ))}
                {streaming && (
                  <div className="flex items-start gap-3">
                    <PresenceOrb size={26} pulsing />
                    <div className="glass max-w-[70%] rounded-2xl rounded-bl-md px-4 py-3">
                      {pendingText ? (
                        <>
                          <span className="inline whitespace-pre-wrap text-[15px] leading-relaxed text-snow/95">
                            {pendingText}
                          </span>
                          <span className="typing-caret" aria-hidden />
                        </>
                      ) : (
                        <TypingIndicator />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div className="relative z-10 px-4 pb-5 pt-1 sm:px-6">
          {loadingConv && <p className="sr-only">Loading conversation…</p>}
          <ChatInput streaming={streaming} onSend={send} disabled={loadingConv} />
        </div>
      </main>

      <HandoffModal
        open={handoffOpen}
        onClose={() => setHandoffOpen(false)}
        conversationId={activeId}
      />
    </div>
  );
}

function Hero({ onPick, sending }: { onPick: (s: string) => void; sending: boolean }) {
  return (
    <motion.div
      className="mx-auto w-full max-w-xl pb-10 text-center"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="relative mx-auto mb-8 flex w-fit items-center justify-center"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.1 }}
      >
        <div className="absolute h-48 w-48 rounded-full bg-viola/25 blur-3xl animate-breathe" />
        <PresenceOrb size={92} pulsing ring />
      </motion.div>

      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-viola">
        24/7 AI support
      </p>
      <h1 className="mb-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Hey there, I'm <span className="text-gradient">Nova</span>.
      </h1>
      <p className="mx-auto mb-8 max-w-md text-[15px] leading-relaxed text-mist">
        Ask me about orders, shipping, returns, or anything else — and I'll connect you to a
        human teammate when you need one.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SUGGESTIONS.map((s, i) => (
          <motion.button
            key={s}
            onClick={() => onPick(s)}
            disabled={sending}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.07 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            className="glass rounded-full px-4 py-2 text-[13px] font-semibold text-mist transition-colors duration-200 hover:border-viola/40 hover:text-snow disabled:opacity-50"
          >
            {s}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}