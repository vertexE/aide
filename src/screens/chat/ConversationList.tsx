import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import { useChat } from "../../app/providers/ChatProvider";
import { Spinner } from "../../components/Spinner";
import styles from "./ConversationList.module.css";

export function ConversationList() {
  const { conversations, draft, dispatch } = useChat();

  return (
    <section className={styles.chatConversationColumn} aria-labelledby="conversations-heading">
      <h2 className={styles.chatConversationHeading} id="conversations-heading">
        conversations
      </h2>
      <Divider />
      <AsciiInput
        aria-label="Create conversation"
        placeholder="start a conversation"
        value={draft}
        onChange={(event) =>
          dispatch({
            type: "chat/draftChanged",
            payload: event.currentTarget.value,
          })
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            dispatch({ type: "chat/conversationAdded" });
          }
        }}
      />

      <div className={styles.chatConversationList}>
        {conversations.map((conversation) => (
          <button className={styles.chatConversationRow} key={conversation.id} type="button">
            <span className={styles.chatConversationTitle}>{conversation.title}</span>
            <span className={styles.chatConversationIndicator}>
              <span>/</span>
              {conversation.status === "WORKING" ? <Spinner /> : null}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
