export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  last_message: string;
  last_role: string | null;
  message_count: number;
}

export interface ConversationDetail extends ConversationSummary {
  messages: Message[];
}

export interface KnowledgeItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  conversation_id: string | null;
  email: string;
  message: string;
  status: string;
  created_at: string;
}

export interface ChatStreamDone {
  conversation_id: string;
  text: string;
}