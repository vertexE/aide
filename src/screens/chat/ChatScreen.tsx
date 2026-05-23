import { useRef } from "react";
import { PLACEHOLDER_ITEM_COUNT } from "../../app/navigation";
import { CHAT_CONVERSATIONS_REGION_ID, type RegionId } from "../../app/navigationRegions";
import { useChat } from "../../app/providers/ChatProvider";
import { useScreenNavigation } from "../../app/providers/NavigationProvider";
import { ConversationList } from "./ConversationList";
import styles from "./ChatScreen.module.css";

export function ChatScreen() {
  const { conversations, draft, dispatch } = useChat();
  const inputRef = useRef<HTMLInputElement>(null);

  useScreenNavigation({
    screen: "CHAT",
    getItemCount: (region: RegionId) => {
      if (region !== CHAT_CONVERSATIONS_REGION_ID) {
        return 0;
      }

      return conversations.length + PLACEHOLDER_ITEM_COUNT;
    },
    onKey: ({ api, cursor, key }) => {
      if (key !== "enter" || cursor.region !== CHAT_CONVERSATIONS_REGION_ID || cursor.index !== 0) {
        return false;
      }

      api.enterEdit(CHAT_CONVERSATIONS_REGION_ID, 0);
      inputRef.current?.focus();
      return true;
    },
  });

  return (
    <section className={styles.chatScreenSection}>
      <ConversationList
        conversations={conversations}
        draft={draft}
        inputRef={inputRef}
        onDraftChange={(value) =>
          dispatch({
            type: "chat/draftChanged",
            payload: value,
          })
        }
        onSubmit={() => dispatch({ type: "chat/conversationAdded" })}
      />
    </section>
  );
}
