import { getAdminToken } from "./auth";
import type {
  ChatStreamDone,
  ConversationDetail,
  ConversationSummary,
  KnowledgeItem,
  Message,
  Ticket,
} from "./types";

const API = "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function adminHeaders(): Record<string, string> {
  const token = getAdminToken();
  return token ? { "X-Admin-Token": token } : {};
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...adminHeaders() },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(body || `Request failed (${res.status})`, res.status);
  }
  return res.json() as Promise<T>;
}

// ---------- Chat ----------

export async function streamChat(
  message: string,
  conversationId: string | null,
  onDelta: (delta: string) => void,
  onDone: (info: ChatStreamDone) => void,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, conversation_id: conversationId }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Chat request failed (${res.status})`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const line = raw.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      try {
        const data = JSON.parse(line.slice(6));
        if (typeof data.delta === "string") {
          text += data.delta;
          onDelta(data.delta);
        } else if (data.type === "done") {
          onDone({ conversation_id: data.conversation_id, text });
        }
      } catch {
        /* ignore malformed frame */
      }
    }
  }
}

// ---------- Conversations ----------

export const listConversations = () =>
  request<ConversationSummary[]>("/conversations");

export const getConversation = (id: string) =>
  request<ConversationDetail>(`/conversations/${id}`);

// ---------- Knowledge base ----------

export const listKnowledge = () => request<KnowledgeItem[]>("/knowledge");

export const createKnowledge = (item: {
  question: string;
  answer: string;
  category: string;
}) => request<KnowledgeItem>("/knowledge", { method: "POST", body: JSON.stringify(item) });

export const updateKnowledge = (
  id: string,
  item: { question: string; answer: string; category: string }
) =>
  request<KnowledgeItem>(`/knowledge/${id}`, {
    method: "PUT",
    body: JSON.stringify(item),
  });

export const deleteKnowledge = (id: string) =>
  request<{ ok: boolean }>(`/knowledge/${id}`, { method: "DELETE" });

// ---------- Tickets ----------

export const createTicket = (ticket: {
  conversation_id: string | null;
  email: string;
  message: string;
}) => request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(ticket) });

export const listTickets = () => request<Ticket[]>("/tickets");

export const updateTicket = (id: string, status: string) =>
  request<Ticket>(`/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

// ---------- Misc ----------

export function tempMessage(conversationId: string, role: Message["role"], content: string): Message {
  return {
    id: crypto.randomUUID(),
    conversation_id: conversationId,
    role,
    content,
    created_at: new Date().toISOString(),
  };
}