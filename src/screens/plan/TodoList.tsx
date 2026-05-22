import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import { useTodos } from "../../app/providers/TodosProvider";
import styles from "./TodoList.module.css";

export function TodoList() {
  const { items, draft, dispatch } = useTodos();

  return (
    <section className={styles.todoListColumn} aria-labelledby="todos-heading">
      <h2 className={styles.todoListHeading} id="todos-heading">
        todos
      </h2>
      <Divider />

      <AsciiInput
        aria-label="Add todo"
        placeholder="[ ] add todo"
        value={draft}
        onChange={(event) =>
          dispatch({
            type: "todos/draftChanged",
            payload: event.currentTarget.value,
          })
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            dispatch({ type: "todos/added" });
          }
        }}
      />

      <div className={styles.todoListItems}>
        {items.map((todo) => (
          <button
            key={todo.id}
            className={`${styles.todoListRow}${
              todo.completed ? ` ${styles.todoListRowCompleted}` : ""
            }`}
            type="button"
            onClick={() =>
              dispatch({
                type: "todos/toggled",
                payload: { id: todo.id },
              })
            }
          >
            <span className={styles.todoListRowPrefix}>[{todo.completed ? "✓" : " "}]</span>
            <span>{todo.text}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
