import { Headset, Lock, Plus } from "lucide-react";
import type { ConversationSummary } from "../../lib/types";
import { cn, timeAgo } from "../../lib/utils";
import { PresenceOrb } from "./PresenceOrb";

interface ConversationSidebarProps {
  conversations: ConversationSummary[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onHandoff: () => void;
}

export function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onHandoff,
}: ConversationSidebarProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <PresenceOrb size={30} />
        <div>
          <p className="font-display text-lg font-bold leading-tight tracking-tight">
            Nova
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">
            AI support
          </p>
        </div>
      </div>

      {/* New chat */}
      <div className="px-4 pb-4">
        <button
          onClick={onNew}
          className="group flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-semibold text-snow transition-all duration-200 hover:border-white/20 hover:bg-white/[0.08]"
        >
          <Plus size={17} className="text-viola transition-transform duration-300 group-hover:rotate-90" />
          New chat
        </button>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-3">
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-faint">
          History
        </p>
        <ul className="space-y-1">
          {conversations.length === 0 && (
            <li className="px-2 py-6 text-center text-sm text-faint">
              No conversations yet.
            </li>
          )}
          {conversations.map((c) => {
            const active = c.id === activeId;
            return (
              <li key={c.id}>
                <button
                  onClick={() => onSelect(c.id)}
                  className={cn(
                    "group w-full rounded-xl px-3 py-2.5 text-left transition-all duration-200",
                    active
                      ? "bg-gradient-to-r from-viola/25 to-aqua/10 shadow-[inset_0_0_0_1px_rgba(139,123,255,0.25)]"
                      : "hover:translate-x-1 hover:bg-white/[0.05]"
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-sm font-semibold",
                        active ? "text-snow" : "text-mist group-hover:text-snow"
                      )}
                    >
                      {c.title}
                    </span>
                    <span className="shrink-0 text-[10px] text-faint">{timeAgo(c.updated_at)}</span>
                  </span>
                  <span className="block truncate pt-0.5 text-xs text-faint">
                    {c.last_message}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer actions */}
      <div className="space-y-1 border-t border-white/[0.07] p-3">
        <button
          onClick={onHandoff}
          className="group flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-mist transition-all duration-200 hover:bg-white/[0.05] hover:text-snow"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] transition-colors group-hover:bg-aqua/15">
            <Headset size={16} />
          </span>
          Talk to a human
        </button>
        <a
          href="#/admin"
          className="group flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-mist transition-all duration-200 hover:bg-white/[0.05] hover:text-snow"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] transition-colors group-hover:bg-viola/15">
            <Lock size={15} />
          </span>
          Admin console
        </a>
      </div>
    </div>
  );
}