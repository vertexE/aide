import type { RefObject } from "react";
import { PLAN_TODOS_REGION_ID } from "../../app/navigationRegions";
import { useNavigation } from "../../app/providers/NavigationProvider";
import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import type { Todo } from "../../app/types";
import styles from "./TodoList.module.css";

type TodoListProps = {
  draft: string;
  inputRef: RefObject<HTMLInputElement>;
  items: Todo[];
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onToggle: (id: string) => void;
};

export function TodoList({ draft, inputRef, items, onDraftChange, onSubmit, onToggle }: TodoListProps) {
  const { enterEdit, exitEdit, focusItem, isHighlighted, mode } = useNavigation();

  return (
    <section className={styles.todoListColumn} aria-labelledby="todos-heading">
      <h2 className={styles.todoListHeading} id="todos-heading">
        todos
      </h2>
      <Divider />

      <AsciiInput
        aria-label="Add todo"
        isHighlighted={mode === "NAV" && isHighlighted(PLAN_TODOS_REGION_ID, 0)}
        onBlur={exitEdit}
        placeholder="[ ] add todo"
        ref={inputRef}
        onFocus={() => enterEdit(PLAN_TODOS_REGION_ID, 0)}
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

      <div className={styles.todoListItems}>
        {items.map((todo, index) => {
          const itemIndex = index + 1;

          return (
            <button
              key={todo.id}
              className={`${styles.todoListRow}${
                todo.completed ? ` ${styles.todoListRowCompleted}` : ""
              }${isHighlighted(PLAN_TODOS_REGION_ID, itemIndex) ? ` ${styles.todoListRowHighlighted}` : ""}`}
              type="button"
              onClick={() => {
                focusItem(PLAN_TODOS_REGION_ID, itemIndex);
                onToggle(todo.id);
              }}
              onFocus={() => focusItem(PLAN_TODOS_REGION_ID, itemIndex)}
            >
              <span className={styles.todoListRowPrefix}>[{todo.completed ? "✓" : " "}]</span>
              <span>{todo.text}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
