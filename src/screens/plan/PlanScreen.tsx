import { NotesList } from "./NotesList";
import { TodoList } from "./TodoList";
import styles from "./PlanScreen.module.css";

export function PlanScreen() {
  return (
    <section className={styles.planScreenSection}>
      <div className={styles.planScreenGrid}>
        <TodoList />
        <NotesList />
      </div>
    </section>
  );
}
