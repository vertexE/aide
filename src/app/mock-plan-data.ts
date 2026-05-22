import type { Note, Todo } from "./types";

export const mockTodos: Todo[] = [
  {
    id: "todo-01",
    text: "review sqlite schema for todos and notes",
    completed: false,
    completed_at: null,
    created_at: "2026-05-22T09:10:00.000Z",
    updated_at: "2026-05-22T09:10:00.000Z",
  },
  {
    id: "todo-02",
    text: "wire tauri command surface for list_todos",
    completed: false,
    completed_at: null,
    created_at: "2026-05-22T09:18:00.000Z",
    updated_at: "2026-05-22T09:18:00.000Z",
  },
  {
    id: "todo-03",
    text: "keep challenge screen thin until plan loop works",
    completed: true,
    completed_at: "2026-05-22T09:25:00.000Z",
    created_at: "2026-05-22T08:52:00.000Z",
    updated_at: "2026-05-22T09:25:00.000Z",
  },
];

export const mockNotes: Note[] = [
  {
    id: "note-01",
    text: "Start with a context and reducer layer before bringing in a larger store.",
    created_at: "2026-05-21T09:41:00.000Z",
    updated_at: "2026-05-21T09:41:00.000Z",
  },
  {
    id: "note-02",
    text: "Use arrow-key navigation as the default mental model even while mouse input remains available.",
    created_at: "2026-05-21T10:12:00.000Z",
    updated_at: "2026-05-21T10:12:00.000Z",
  },
  {
    id: "note-03",
    text: "Plan is the proving ground for inline input and singular highlight behavior.",
    created_at: "2026-05-22T10:34:00.000Z",
    updated_at: "2026-05-22T10:34:00.000Z",
  },
];
