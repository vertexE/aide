import type { NavDirection, RegionAxis } from "./navigation";
import {
  CHAT_CONVERSATIONS_REGION_ID,
  CHALLENGES_OPEN_REGION_ID,
  CHALLENGES_SOLVED_REGION_ID,
  NAV_REGION_ID,
  PLAN_NOTES_REGION_ID,
  PLAN_TODOS_REGION_ID,
  type RegionId,
} from "./navigationRegions";
import type { ScreenId } from "./types";

type NavigationRegionConfig = {
  axis: RegionAxis;
  neighbors: Partial<Record<NavDirection, RegionId>>;
  screen: ScreenId | null;
};

export const NAVIGATION_GRAPH: Record<RegionId, NavigationRegionConfig> = {
  [NAV_REGION_ID]: {
    axis: "horizontal",
    neighbors: {},
    screen: null,
  },
  [PLAN_TODOS_REGION_ID]: {
    axis: "vertical",
    neighbors: {
      right: PLAN_NOTES_REGION_ID,
      up: NAV_REGION_ID,
    },
    screen: "PLAN",
  },
  [PLAN_NOTES_REGION_ID]: {
    axis: "vertical",
    neighbors: {
      left: PLAN_TODOS_REGION_ID,
      up: NAV_REGION_ID,
    },
    screen: "PLAN",
  },
  [CHAT_CONVERSATIONS_REGION_ID]: {
    axis: "vertical",
    neighbors: {
      up: NAV_REGION_ID,
    },
    screen: "CHAT",
  },
  [CHALLENGES_OPEN_REGION_ID]: {
    axis: "vertical",
    neighbors: {
      right: CHALLENGES_SOLVED_REGION_ID,
      up: NAV_REGION_ID,
    },
    screen: "CHALLENGE",
  },
  [CHALLENGES_SOLVED_REGION_ID]: {
    axis: "vertical",
    neighbors: {
      left: CHALLENGES_OPEN_REGION_ID,
      up: NAV_REGION_ID,
    },
    screen: "CHALLENGE",
  },
};

export const SCREEN_LANDING: Record<ScreenId, { index: number; region: RegionId }> = {
  PLAN: {
    index: 0,
    region: PLAN_TODOS_REGION_ID,
  },
  CHAT: {
    index: 0,
    region: CHAT_CONVERSATIONS_REGION_ID,
  },
  CHALLENGE: {
    index: 0,
    region: CHALLENGES_OPEN_REGION_ID,
  },
  SETTINGS: {
    index: 3,
    region: NAV_REGION_ID,
  },
};
