import { motion } from "motion/react";
import { CheckCircle2, Clock3, Inbox, Mail, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { listTickets, updateTicket } from "../../lib/api";
import type { Ticket } from "../../lib/types";
import { Badge, Skeleton } from "../ui/primitives";
import { formatDate } from "../../lib/utils";

export function TicketsPanel() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);

  const load = async () => {
    setTickets(null);
    setTickets(await listTickets());
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (t: Ticket) => {
    await updateTicket(t.id, t.status === "open" ? "resolved" : "open");
    load();
  };

  const openCount = tickets?.filter((t) => t.status === "open").length ?? 0;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Handoff tickets</h2>
          <p className="text-sm text-mist">
            Customers who asked to talk to a human land here.
          </p>
        </div>
        {tickets && (
          <Badge className={openCount ? "border-ember/40 text-ember" : "border-aqua/40 text-aqua"}>
            {openCount ? <Clock3 size={12} /> : <CheckCircle2 size={12} />}
            {openCount} open · {tickets.length - openCount} resolved
          </Badge>
        )}
      </div>

      {!tickets ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <Inbox size={28} className="mx-auto mb-2 text-faint" />
          <p className="text-sm font-semibold text-snow">All clear</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-mist">
            No handoff requests yet. When a customer asks for a human, their ticket appears here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {tickets.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.4) }}
              className={`glass rounded-2xl p-4 transition-colors duration-200 hover:border-viola/30 ${
                t.status === "resolved" ? "opacity-70" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge
                    className={
                      t.status === "open"
                        ? "border-ember/40 bg-ember/10 text-ember"
                        : "border-aqua/40 bg-aqua/10 text-aqua"
                    }
                  >
                    {t.status === "open" ? <Clock3 size={11} /> : <CheckCircle2 size={11} />}
                    {t.status}
                  </Badge>
                  <span className="text-[11px] text-faint">{formatDate(t.created_at)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-xs text-mist">
                    <Mail size={12} /> {t.email}
                  </span>
                  {t.conversation_id && (
                    <span className="flex items-center gap-1.5 text-[11px] text-faint">
                      <MessageSquare size={12} /> chat attached
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mist">
                {t.message}
              </p>
              <div className="mt-3 flex justify-end">
                <button
                  onClick={() => toggle(t)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    t.status === "open"
                      ? "bg-aqua/15 text-aqua hover:bg-aqua/25"
                      : "bg-white/[0.05] text-mist hover:bg-white/[0.1] hover:text-snow"
                  }`}
                >
                  {t.status === "open" ? "Mark resolved" : "Reopen"}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}