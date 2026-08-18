import { motion } from "motion/react";
import { BookOpenText, LogOut, MessagesSquare, Ticket } from "lucide-react";
import { useState } from "react";
import { LoginGate } from "../components/admin/LoginGate";
import { KnowledgePanel } from "../components/admin/KnowledgePanel";
import { ConversationsPanel } from "../components/admin/ConversationsPanel";
import { TicketsPanel } from "../components/admin/TicketsPanel";
import { clearAdminToken } from "../lib/auth";
import { cn } from "../lib/utils";
import { PresenceOrb } from "../components/chat/PresenceOrb";

type Tab = "knowledge" | "conversations" | "tickets";

const TABS: { id: Tab; label: string; icon: typeof BookOpenText }[] = [
  { id: "knowledge", label: "Knowledge base", icon: BookOpenText },
  { id: "conversations", label: "Conversations", icon: MessagesSquare },
  { id: "tickets", label: "Handoff tickets", icon: Ticket },
];

export default function AdminPage() {
  return (
    <LoginGate>
      <AdminApp />
    </LoginGate>
  );
}

function AdminApp() {
  const [tab, setTab] = useState<Tab>("knowledge");

  return (
    <div className="aurora relative flex h-full overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0" />

      <aside className="glass-deep flex w-64 shrink-0 flex-col border-r border-white/[0.06]">
        <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
          <PresenceOrb size={30} />
          <div>
            <p className="font-display text-lg font-bold leading-tight">Nova</p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">
              Admin console
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200",
                tab === id
                  ? "bg-gradient-to-r from-viola/25 to-aqua/10 text-snow shadow-[inset_0_0_0_1px_rgba(139,123,255,0.25)]"
                  : "text-mist hover:translate-x-1 hover:bg-white/[0.05] hover:text-snow"
              )}
            >
              <Icon size={16} className={tab === id ? "text-viola" : ""} />
              {label}
            </button>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/[0.07] p-3">
          <a
            href="#/"
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-mist transition-all duration-200 hover:bg-white/[0.05] hover:text-snow"
          >
            <MessagesSquare size={15} /> Back to chat
          </a>
          <button
            onClick={() => {
              clearAdminToken();
              window.location.hash = "#/";
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-mist transition-all duration-200 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={15} /> Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === "knowledge" && <KnowledgePanel />}
            {tab === "conversations" && <ConversationsPanel />}
            {tab === "tickets" && <TicketsPanel />}
          </motion.div>
        </div>
      </main>
    </div>
  );
}