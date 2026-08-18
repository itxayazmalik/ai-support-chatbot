import { motion } from "motion/react";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { getConversation, listConversations } from "../../lib/api";
import type { ConversationDetail, ConversationSummary } from "../../lib/types";
import { Badge, Skeleton } from "../ui/primitives";
import { PresenceOrb } from "../chat/PresenceOrb";
import { timeAgo } from "../../lib/utils";

export function ConversationsPanel() {
  const [list, setList] = useState<ConversationSummary[] | null>(null);
  const [open, setOpen] = useState<ConversationDetail | null>(null);

  const load = async () => {
    setList(null);
    setList(await listConversations());
  };

  useEffect(() => {
    load();
  }, []);

  if (open) {
    return (
      <div>
        <button
          onClick={() => setOpen(null)}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-mist transition-colors hover:text-snow"
        >
          <ArrowLeft size={16} /> All conversations
        </button>
        <h2 className="mb-5 truncate font-display text-2xl font-bold">{open.title}</h2>
        <div className="space-y-4">
          {open.messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}
            >
              {m.role === "assistant" && <PresenceOrb size={26} />}
              <div
                className={`max-w-[78%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "user-bubble rounded-br-md text-snow"
                    : "glass rounded-bl-md text-snow/95"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">Conversations</h2>
        <p className="text-sm text-mist">Every chat a customer has had with Nova.</p>
      </div>

      {!list ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : list.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-snow">No conversations yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-mist">
            Customer chats will appear here as they happen.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {list.map((c, i) => (
            <motion.button
              key={c.id}
              onClick={async () => setOpen(await getConversation(c.id))}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3) }}
              whileHover={{ y: -2 }}
              className="glass group flex items-center gap-4 rounded-2xl p-4 text-left transition-colors duration-200 hover:border-viola/30"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] transition-colors group-hover:bg-viola/15">
                <MessageSquare size={17} className="text-mist group-hover:text-viola" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-snow">{c.title}</span>
                  <span className="shrink-0 text-[11px] text-faint">{timeAgo(c.updated_at)}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-2">
                  <span className="truncate text-xs text-mist">{c.last_message}</span>
                  <Badge className="shrink-0">{c.message_count} msgs</Badge>
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}