import type { ScreenId } from "./types";
import type { RegionId } from "./navigationRegions";

export const KEYBOARD_HELP = [
  {
    keys: [{ key: "enter", label: "ENTER" }],
    help: "interactivity",
  },
  {
    keys: [{ key: "e", label: "E" }],
    help: "edit",
  },
  {
    keys: [{ key: "g", label: "G" }],
    help: "generate",
  },
  {
    keys: [
      { key: "up", label: "↑" },
      { key: "down", label: "↓" },
      { key: "left", label: "←" },
      { key: "right", label: "→" },
    ],
    help: "movement",
  },
  {
    keys: [{ key: "slash", label: "/" }],
    help: "search",
  },
  {
    keys: [{ key: "question", label: "?" }],
    help: "show/hide footer",
  },
  {
    keys: [{ key: "escape", label: "ESC" }],
    help: "go back",
  },
] as const;

export type NavKey = (typeof KEYBOARD_HELP)[number]["keys"][number]["key"];

export type NavDirection = Extract<NavKey, "up" | "down" | "left" | "right">;
export type NavigationMode = "NAV" | "EDIT";
export type RegionAxis = "vertical" | "horizontal";
export const PLACEHOLDER_ITEM_COUNT = 1;

export type NavCursor = {
  screen: ScreenId;
  index: number;
  region: RegionId;
};

export type ScreenNavigationApi = {
  enterEdit: (regionId: RegionId, index: number) => void;
  exitEdit: () => void;
  focusItem: (regionId: RegionId, index: number) => void;
};

export type ScreenNavigationAdapter = {
  screen: ScreenId;
  getItemCount: (region: RegionId) => number;
  onKey: (args: {
    api: ScreenNavigationApi;
    cursor: NavCursor;
    key: NavKey;
  }) => boolean;
};

export function normalizeNavKey(rawKey: string): NavKey | null {
  switch (rawKey) {
    case "ArrowUp":
      return "up";
    case "ArrowDown":
      return "down";
    case "ArrowLeft":
      return "left";
    case "ArrowRight":
      return "right";
    case "Enter":
      return "enter";
    case "Escape":
      return "escape";
    case "e":
    case "E":
      return "e";
    case "g":
    case "G":
      return "g";
    case "/":
      return "slash";
    case "?":
      return "question";
    default:
      return null;
  }
}
