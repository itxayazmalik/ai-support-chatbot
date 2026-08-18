import { motion } from "motion/react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ApiError, listKnowledge } from "../../lib/api";
import { clearAdminToken, getAdminToken, setAdminToken } from "../../lib/auth";
import { Button, Input } from "../ui/primitives";

export function LoginGate({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(() => Boolean(getAdminToken()));
  const [value, setValue] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const unlock = async () => {
    if (!value || checking) return;
    setChecking(true);
    setError("");
    setAdminToken(value);
    try {
      await listKnowledge();
      setAuthed(true);
    } catch (e) {
      clearAdminToken();
      setError(
        e instanceof ApiError && e.status === 401
          ? "That password doesn't match. Try again."
          : "Can't reach the backend. Is it running on port 8000?"
      );
    } finally {
      setChecking(false);
    }
  };

  if (authed) return <>{children}</>;

  return (
    <div className="aurora relative flex h-full items-center justify-center overflow-hidden p-4">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="glass-deep relative w-full max-w-sm rounded-3xl p-8"
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-viola/30 to-aqua/20">
            <ShieldCheck size={20} className="text-viola" />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold leading-tight">Admin console</h1>
            <p className="text-xs text-mist">Restricted area — password required</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            unlock();
          }}
          className="space-y-4"
        >
          <div className="relative">
            <KeyRound
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
            />
            <Input
              type="password"
              placeholder="Admin password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-red-400/20 bg-red-400/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </motion.p>
          )}

          <Button className="w-full" type="submit" disabled={!value || checking}>
            {checking ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Unlocking…
              </>
            ) : (
              "Unlock console"
            )}
          </Button>
        </form>

        <p className="mt-5 text-center text-[11px] text-faint">
          Default password: <code className="text-mist">admin123</code> (set in{" "}
          <code className="text-mist">backend/.env</code>)
        </p>
      </motion.div>
    </div>
  );
}