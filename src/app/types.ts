export type ScreenId = "PLAN" | "CHAT" | "CHALLENGE" | "SETTINGS";

export type Todo = {
  id: string;
  text: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Note = {
  id: string;
  text: string;
  created_at: string;
  updated_at: string;
};

export type ConversationStatus = "WORKING" | "READY";

export type Conversation = {
  id: string;
  title: string;
  status: ConversationStatus;
  working_directory: string;
  snapshot_id: string | null;
  created_at: string;
  updated_at: string;
};

export type MessageSource = "USER" | "LLM";

export type Message = {
  id: string;
  conversation_id: string;
  source: MessageSource;
  text: string;
  created_at: string;
  updated_at: string;
};

export type Snapshot = {
  id: string;
  snapshot: string;
  created_at: string;
  updated_at: string;
};

// TODO: still need data model to be finalized
export type Challenge = {
  id: string;
  title: string;
  is_solved: boolean;
  difficulty: 1 | 2 | 3;
};
