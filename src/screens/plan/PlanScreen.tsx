import { useRef } from "react";
import { PLACEHOLDER_ITEM_COUNT } from "../../app/navigation";
import {
  PLAN_NOTES_REGION_ID,
  PLAN_TODOS_REGION_ID,
  type RegionId,
} from "../../app/navigationRegions";
import { useNotes } from "../../app/providers/NotesProvider";
import { useScreenNavigation } from "../../app/providers/NavigationProvider";
import { useTodos } from "../../app/providers/TodosProvider";
import { NotesList } from "./NotesList";
import { TodoList } from "./TodoList";
import styles from "./PlanScreen.module.css";

export function PlanScreen() {
  const { items: todos, draft: todoDraft, dispatch: todoDispatch } = useTodos();
  const { items: notes, draft: noteDraft, dispatch: noteDispatch } = useNotes();
  const todoInputRef = useRef<HTMLInputElement>(null);
  const noteInputRef = useRef<HTMLInputElement>(null);

  useScreenNavigation({
    screen: "PLAN",
    getItemCount: (region: RegionId) => {
      switch (region) {
        case PLAN_TODOS_REGION_ID:
          return todos.length + PLACEHOLDER_ITEM_COUNT;
        case PLAN_NOTES_REGION_ID:
          return notes.length + PLACEHOLDER_ITEM_COUNT;
        default:
          return 0;
      }
    },
    onKey: ({ api, cursor, key }) => {
      if (key !== "enter") {
        return false;
      }

      if (cursor.region === PLAN_TODOS_REGION_ID) {
        if (cursor.index === 0) {
          api.enterEdit(PLAN_TODOS_REGION_ID, 0);
          todoInputRef.current?.focus();
          return true;
        }

        const todo = todos[cursor.index - 1];

        if (!todo) {
          return false;
        }

        todoDispatch({
          type: "todos/toggled",
          payload: { id: todo.id },
        });
        return true;
      }

      if (cursor.region === PLAN_NOTES_REGION_ID && cursor.index === 0) {
        api.enterEdit(PLAN_NOTES_REGION_ID, 0);
        noteInputRef.current?.focus();
        return true;
      }

      return false;
    },
  });

  return (
    <section className={styles.planScreenSection}>
      <div className={styles.planScreenGrid}>
        <TodoList
          draft={todoDraft}
          inputRef={todoInputRef}
          items={todos}
          onDraftChange={(value) =>
            todoDispatch({
              type: "todos/draftChanged",
              payload: value,
            })
          }
          onSubmit={() => todoDispatch({ type: "todos/added" })}
          onToggle={(id) =>
            todoDispatch({
              type: "todos/toggled",
              payload: { id },
            })
          }
        />
        <NotesList
          draft={noteDraft}
          inputRef={noteInputRef}
          items={notes}
          onDraftChange={(value) =>
            noteDispatch({
              type: "notes/draftChanged",
              payload: value,
            })
          }
          onSubmit={() => noteDispatch({ type: "notes/added" })}
        />
      </div>
    </section>
  );
}
