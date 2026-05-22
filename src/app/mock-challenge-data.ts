import type { Challenge } from "./types";

export const mockChallenges: Challenge[] = [
  {
    id: "challenge-01",
    title: "Implement global arrow-key navigation",
    is_solved: false,
    difficulty: 3,
  },
  {
    id: "challenge-02",
    title: "Persist plan data through tauri sqlite commands",
    is_solved: false,
    difficulty: 2,
  },
  {
    id: "challenge-03",
    title: "Render pierre diffs inside challenge review flow",
    is_solved: true,
    difficulty: 3,
  },
  {
    id: "challenge-04",
    title: "Stabilize chat websocket lifecycle",
    is_solved: true,
    difficulty: 2,
  },
];
