import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  useContext,
  useMemo,
  useReducer,
} from "react";
import { mockNotes } from "../mock-plan-data";
import type { Note } from "../types";

type NotesState = {
  items: Note[];
  draft: string;
};

type NotesAction =
  | { type: "notes/draftChanged"; payload: string }
  | { type: "notes/added" };

type NotesContextValue = NotesState & {
  dispatch: Dispatch<NotesAction>;
};

const NotesContext = createContext<NotesContextValue | null>(null);

const initialState: NotesState = {
  items: mockNotes,
  draft: "",
};

function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case "notes/draftChanged":
      return {
        ...state,
        draft: action.payload,
      };
    case "notes/added": {
      const text = state.draft.trim();

      if (!text) {
        return state;
      }

      const now = new Date().toISOString();

      return {
        items: [
          ...state.items,
          {
            id: `note-${state.items.length + 1}`,
            text,
            created_at: now,
            updated_at: now,
          },
        ],
        draft: "",
      };
    }
    default:
      return state;
  }
}

export function NotesProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(notesReducer, initialState);
  const value = useMemo(() => ({ ...state, dispatch }), [state]);

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const context = useContext(NotesContext);

  if (!context) {
    throw new Error("useNotes must be used within a NotesProvider");
  }

  return context;
}
