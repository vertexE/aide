import { ConversationList } from "./ConversationList";
import styles from "./ChatScreen.module.css";

export function ChatScreen() {
  return (
    <section className={styles.chatScreenSection}>
      <ConversationList />
    </section>
  );
}
