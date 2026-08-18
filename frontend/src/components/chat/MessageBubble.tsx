import { motion } from "motion/react";
import type { Message } from "../../lib/types";
import { cn } from "../../lib/utils";
import { PresenceOrb } from "./PresenceOrb";

interface MessageBubbleProps {
  message: Message;
  streaming?: boolean;
}

export function MessageBubble({ message, streaming }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={cn("flex items-end gap-3", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && <PresenceOrb size={26} className="mb-0.5" />}
      <div
        className={cn(
          "max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed sm:max-w-[70%]",
          isUser
            ? "user-bubble rounded-br-md text-snow"
            : "glass text-snow/95 rounded-bl-md"
        )}
      >
        <span className="inline">{message.content}</span>
        {streaming && <span className="typing-caret" aria-hidden />}
      </div>
    </motion.div>
  );
}