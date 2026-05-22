import type { ScreenId } from "./types";

export type ScreenDefinition = {
  id: ScreenId;
  index: string;
  label: string;
};

export const SCREENS: ScreenDefinition[] = [
  { id: "PLAN", index: "01", label: "Plan" },
  { id: "CHAT", index: "02", label: "Chat" },
  { id: "CHALLENGE", index: "03", label: "Challenge" },
  { id: "SETTINGS", index: "04", label: "Settings" },
];
