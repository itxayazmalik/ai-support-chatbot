import { motion } from "motion/react";
import { Check, Loader2, Mail, MessageSquareText } from "lucide-react";
import { useState } from "react";
import { createTicket, ApiError } from "../../lib/api";
import { Button, Field, Input, Textarea } from "../ui/primitives";

interface HandoffModalProps {
  open: boolean;
  onClose: () => void;
  conversationId: string | null;
}

const SUGGESTIONS = [
  "Long wait for my order's tracking link",
  "Item arrived damaged",
  "Need help with an order change",
  "Can I get a refund?",
];

export function HandoffModal({ open, onClose, conversationId }: HandoffModalProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async () => {
    if (!email.trim() || !message.trim() || status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      await createTicket({
        conversation_id: conversationId,
        email: email.trim(),
        message: `${message.trim()}${email.trim() ? `\n\nContact: ${email.trim()}` : ""}`,
      });
      setStatus("done");
    } catch (e) {
      setStatus("error");
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    }
  };

  const pick = (text: string) => setMessage(text);

  return (
    <motion.div
      className={`fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      initial={{ opacity: 0 }}
      animate={open ? { opacity: 1 } : { opacity: 0 }}
    >
      <div
        className={`absolute inset-0 bg-ink/70 backdrop-blur-sm ${open ? "" : "hidden"}`}
        onClick={status === "idle" || status === "error" ? onClose : undefined}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        className="glass-deep relative w-full max-w-md rounded-3xl p-6"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={open ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {status === "done" ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-aqua/30 to-viola/30 shadow-[0_0_40px_-8px_rgba(62,230,194,0.6)]"
            >
              <Check size={30} className="text-aqua" strokeWidth={3} />
            </motion.span>
            <h3 className="font-display text-xl font-bold">Request received</h3>
            <p className="text-sm leading-relaxed text-mist">
              A human teammate will reply to <span className="text-aqua">{email}</span> within a
              few hours on business days.
            </p>
            <Button className="mt-4" onClick={onClose}>
              Back to chat
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-viola/30 to-aqua/20">
                <MessageSquareText size={20} className="text-viola" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold leading-tight">Talk to a human</h3>
                <p className="text-xs text-mist">We reply within a few hours on business days</p>
              </div>
            </div>

            <div className="space-y-4">
              <Field label="Best email to reach you">
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field label="What's going on?">
                <Textarea
                  rows={3}
                  placeholder="Briefly describe your issue…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </Field>

              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => pick(s)}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-mist transition-all duration-200 hover:border-viola/50 hover:text-snow"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {error && (
                <p className="rounded-xl border border-red-400/20 bg-red-400/10 px-3.5 py-2.5 text-xs text-red-300">
                  {error}
                </p>
              )}

              <Button
                className="w-full"
                onClick={submit}
                disabled={!email.trim() || !message.trim() || status === "sending"}
              >
                {status === "sending" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    <Mail size={16} /> Send to human team
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}