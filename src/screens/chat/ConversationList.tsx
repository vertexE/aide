import type { RefObject } from "react";
import { CHAT_CONVERSATIONS_REGION_ID } from "../../app/navigationRegions";
import { useNavigation } from "../../app/providers/NavigationProvider";
import type { Conversation } from "../../app/types";
import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import { Spinner } from "../../components/Spinner";
import styles from "./ConversationList.module.css";

type ConversationListProps = {
  conversations: Conversation[];
  draft: string;
  inputRef: RefObject<HTMLInputElement>;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
};

export function ConversationList({
  conversations,
  draft,
  inputRef,
  onDraftChange,
  onSubmit,
}: ConversationListProps) {
  const { enterEdit, exitEdit, focusItem, isHighlighted, mode } = useNavigation();

  return (
    <section className={styles.chatConversationColumn} aria-labelledby="conversations-heading">
      <h2 className={styles.chatConversationHeading} id="conversations-heading">
        conversations
      </h2>
      <Divider />
      <AsciiInput
        aria-label="Create conversation"
        isHighlighted={mode === "NAV" && isHighlighted(CHAT_CONVERSATIONS_REGION_ID, 0)}
        onBlur={exitEdit}
        placeholder="start a conversation"
        ref={inputRef}
        onFocus={() => enterEdit(CHAT_CONVERSATIONS_REGION_ID, 0)}
        value={draft}
        onChange={(event) => onDraftChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
            requestAnimationFrame(() => {
              inputRef.current?.blur();
              exitEdit();
            });
          }
        }}
      />

      <div className={styles.chatConversationList}>
        {conversations.map((conversation, index) => {
          const itemIndex = index + 1;

          return (
            <button
              className={`${styles.chatConversationRow}${
                isHighlighted(CHAT_CONVERSATIONS_REGION_ID, itemIndex)
                  ? ` ${styles.chatConversationRowHighlighted}`
                  : ""
              }`}
              key={conversation.id}
              onClick={() => focusItem(CHAT_CONVERSATIONS_REGION_ID, itemIndex)}
              onFocus={() => focusItem(CHAT_CONVERSATIONS_REGION_ID, itemIndex)}
              type="button"
            >
              <span className={styles.chatConversationTitle}>{conversation.title}</span>
              <span className={styles.chatConversationIndicator}>
                <span>/</span>
                {conversation.status === "WORKING" ? <Spinner /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
