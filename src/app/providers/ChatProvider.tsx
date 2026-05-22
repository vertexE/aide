import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  useContext,
  useMemo,
  useReducer,
} from "react";
import { mockConversations } from "../mock-chat-data";
import type { Conversation } from "../types";

type ChatState = {
  conversations: Conversation[];
  draft: string;
};

type ChatAction =
  | { type: "chat/draftChanged"; payload: string }
  | { type: "chat/conversationAdded" };

type ChatContextValue = ChatState & {
  dispatch: Dispatch<ChatAction>;
};

const ChatContext = createContext<ChatContextValue | null>(null);

const initialState: ChatState = {
  conversations: mockConversations,
  draft: "",
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "chat/draftChanged":
      return {
        ...state,
        draft: action.payload,
      };
    case "chat/conversationAdded": {
      const title = state.draft.trim();

      if (!title) {
        return state;
      }

      const now = new Date().toISOString();

      return {
        conversations: [
          {
            id: `conversation-${state.conversations.length + 1}`,
            title,
            status: "WORKING",
            working_directory: "/Users/jfdenton/tools/aide",
            snapshot_id: null,
            created_at: now,
            updated_at: now,
          },
          ...state.conversations,
        ],
        draft: "",
      };
    }
    default:
      return state;
  }
}

export function ChatProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const value = useMemo(() => ({ ...state, dispatch }), [state]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }

  return context;
}
