import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";

interface ChatInputProps {
  streaming: boolean;
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ streaming, onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (disabled) setValue("");
  }, [disabled]);

  const canSend = value.trim().length > 0 && !streaming && !disabled;

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const submit = () => {
    if (!canSend) return;
    onSend(value.trim());
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  };

  return (
    <div className="glass-deep mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl p-2 pl-4 transition-shadow duration-300 focus-within:shadow-[0_0_0_3px_rgba(139,123,255,0.18),0_20px_60px_-20px_rgba(139,123,255,0.25)]">
      <textarea
        ref={ref}
        rows={1}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          setValue(e.target.value);
          resize();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={streaming ? "Nova is replying…" : "Ask about orders, shipping, returns…"}
        className="max-h-40 flex-1 resize-none bg-transparent py-2.5 text-[15px] text-snow placeholder:text-faint outline-none disabled:opacity-60"
      />
      <button
        onClick={submit}
        disabled={!canSend}
        aria-label="Send message"
        className={cn(
          "sheen mb-1 rounded-xl p-3 transition-all duration-200",
          !canSend
            ? "cursor-not-allowed bg-white/[0.04] text-faint"
            : "bg-gradient-to-br from-viola to-[#5e48dc] text-snow shadow-[0_8px_24px_-8px_rgba(139,123,255,0.8)] hover:scale-[1.04] hover:shadow-[0_12px_32px_-8px_rgba(139,123,255,0.95)] active:scale-95"
        )}
      >
        <ArrowUp size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}