import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  useContext,
  useMemo,
  useReducer,
} from "react";
import { mockTodos } from "../mock-plan-data";
import type { Todo } from "../types";

type TodosState = {
  items: Todo[];
  draft: string;
};

type TodosAction =
  | { type: "todos/draftChanged"; payload: string }
  | { type: "todos/added" }
  | { type: "todos/toggled"; payload: { id: string } };

type TodosContextValue = TodosState & {
  dispatch: Dispatch<TodosAction>;
};

const TodosContext = createContext<TodosContextValue | null>(null);

const initialState: TodosState = {
  items: mockTodos,
  draft: "",
};

function todosReducer(state: TodosState, action: TodosAction): TodosState {
  switch (action.type) {
    case "todos/draftChanged":
      return {
        ...state,
        draft: action.payload,
      };
    case "todos/added": {
      const text = state.draft.trim();

      if (!text) {
        return state;
      }

      const now = new Date().toISOString();

      return {
        items: [
          ...state.items,
          {
            id: `todo-${state.items.length + 1}`,
            text,
            completed: false,
            completed_at: null,
            created_at: now,
            updated_at: now,
          },
        ],
        draft: "",
      };
    }
    case "todos/toggled":
      return {
        ...state,
        items: state.items.map((item) => {
          if (item.id !== action.payload.id) {
            return item;
          }

          const completed = !item.completed;
          const updatedAt = new Date().toISOString();

          return {
            ...item,
            completed,
            completed_at: completed ? updatedAt : null,
            updated_at: updatedAt,
          };
        }),
      };
    default:
      return state;
  }
}

export function TodosProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(todosReducer, initialState);
  const value = useMemo(() => ({ ...state, dispatch }), [state]);

  return <TodosContext.Provider value={value}>{children}</TodosContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodosContext);

  if (!context) {
    throw new Error("useTodos must be used within a TodosProvider");
  }

  return context;
}
