import {
  createContext,
  type Context,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import { NAVIGATION_GRAPH, SCREEN_LANDING } from "../navigationGraph";
import type {
  NavCursor,
  NavDirection,
  NavigationMode,
  NavKey,
  ScreenNavigationAdapter,
  ScreenNavigationApi,
} from "../navigation";
import { normalizeNavKey } from "../navigation";
import { NAV_REGION_ID, type RegionId } from "../navigationRegions";
import { SCREENS } from "../screens";
import type { ScreenId } from "../types";

type NavigationContextValue = {
  currentScreen: ScreenId;
  cursor: NavCursor;
  enterEdit: (regionId: RegionId, index: number) => void;
  exitEdit: () => void;
  focusItem: (regionId: RegionId, index: number) => void;
  handleKeyDown: (event: KeyboardEvent) => void;
  isHighlighted: (regionId: RegionId, index: number) => boolean;
  mode: NavigationMode;
  registerScreenNavigation: (adapter: ScreenNavigationAdapter) => void;
  unregisterScreenNavigation: (screen: ScreenId) => void;
};

type NavigationGlobal = typeof globalThis & {
  __aideNavigationContext__?: Context<NavigationContextValue | null>;
};

const navigationGlobal = globalThis as NavigationGlobal;

const NavigationContext =
  navigationGlobal.__aideNavigationContext__ ?? createContext<NavigationContextValue | null>(null);

NavigationContext.displayName = "NavigationContext";
navigationGlobal.__aideNavigationContext__ = NavigationContext;

type NavigationState = {
  cursor: NavCursor;
  mode: NavigationMode;
};

type NavigationAction =
  | { type: "cursor/set"; payload: NavCursor }
  | { type: "mode/set"; payload: NavigationMode };

const SCREEN_BY_NAV_INDEX = SCREENS.map((screen) => screen.id);

const NAV_INDEX_BY_SCREEN = Object.fromEntries(
  SCREENS.map((screen, index) => [screen.id, index]),
) as Record<ScreenId, number>;

function navigationReducer(state: NavigationState, action: NavigationAction): NavigationState {
  switch (action.type) {
    case "cursor/set":
      if (
        state.cursor.screen === action.payload.screen &&
        state.cursor.region === action.payload.region &&
        state.cursor.index === action.payload.index
      ) {
        return state;
      }

      return {
        ...state,
        cursor: action.payload,
      };
    case "mode/set":
      if (state.mode === action.payload) {
        return state;
      }

      return {
        ...state,
        mode: action.payload,
      };
    default:
      return state;
  }
}

function blurActiveElement() {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

function clampIndex(index: number, count: number) {
  return Math.max(0, Math.min(index, count - 1));
}

export function NavigationProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(navigationReducer, {
    cursor: {
      index: NAV_INDEX_BY_SCREEN.PLAN,
      region: NAV_REGION_ID,
      screen: "PLAN",
    },
    mode: "NAV",
  });
  const stateRef = useRef(state);
  const screenAdapterRef = useRef<ScreenNavigationAdapter | null>(null);
  stateRef.current = state;

  const focusHeader = useCallback((screen: ScreenId) => {
    dispatch({
      type: "cursor/set",
      payload: {
        index: NAV_INDEX_BY_SCREEN[screen],
        region: NAV_REGION_ID,
        screen,
      },
    });
  }, []);

  const getRegionItemCount = useCallback((regionId: RegionId) => {
    if (regionId === NAV_REGION_ID) {
      return SCREENS.length;
    }

    return screenAdapterRef.current?.getItemCount(regionId) ?? 0;
  }, []);

  const focusItem = useCallback((regionId: RegionId, index: number) => {
    if (regionId === NAV_REGION_ID) {
      const nextScreen = SCREEN_BY_NAV_INDEX[index];

      if (!nextScreen) {
        return;
      }

      focusHeader(nextScreen);
      return;
    }

    const itemCount = getRegionItemCount(regionId);

    if (itemCount === 0) {
      return;
    }

    dispatch({
      type: "cursor/set",
      payload: {
        index: clampIndex(index, itemCount),
        region: regionId,
        screen: NAVIGATION_GRAPH[regionId].screen ?? stateRef.current.cursor.screen,
      },
    });
  }, [focusHeader, getRegionItemCount]);

  const enterEdit = useCallback((regionId: RegionId, index: number) => {
    if (regionId === NAV_REGION_ID) {
      focusItem(regionId, index);
      return;
    }

    const itemCount = getRegionItemCount(regionId);

    if (itemCount === 0) {
      return;
    }

    dispatch({
      type: "cursor/set",
      payload: {
        index: clampIndex(index, itemCount),
        region: regionId,
        screen: NAVIGATION_GRAPH[regionId].screen ?? stateRef.current.cursor.screen,
      },
    });
    dispatch({ type: "mode/set", payload: "EDIT" });
  }, [focusItem, getRegionItemCount]);

  const exitEdit = useCallback(() => {
    blurActiveElement();
    dispatch({ type: "mode/set", payload: "NAV" });
  }, []);

  const isHighlighted = useCallback((regionId: RegionId, index: number) => {
    return state.cursor.region === regionId && state.cursor.index === index;
  }, [state.cursor]);

  const reconcileCursor = useCallback(() => {
    const currentCursor = stateRef.current.cursor;

    if (currentCursor.region === NAV_REGION_ID) {
      const nextScreen = SCREEN_BY_NAV_INDEX[currentCursor.index];

      if (!nextScreen || nextScreen !== currentCursor.screen) {
        focusHeader(currentCursor.screen);
      }

      return;
    }

    const itemCount = getRegionItemCount(currentCursor.region);

    if (itemCount === 0) {
      focusHeader(currentCursor.screen);
      return;
    }

    const nextIndex = clampIndex(currentCursor.index, itemCount);

    if (nextIndex !== currentCursor.index) {
      dispatch({
        type: "cursor/set",
        payload: {
          ...currentCursor,
          index: nextIndex,
        },
      });
    }
  }, [focusHeader, getRegionItemCount]);

  const moveCursor = useCallback((direction: NavDirection) => {
    const currentCursor = stateRef.current.cursor;

    if (currentCursor.region === NAV_REGION_ID) {
      if (direction === "left" || direction === "right") {
        const offset = direction === "left" ? -1 : 1;
        const nextScreen = SCREEN_BY_NAV_INDEX[currentCursor.index + offset];

        if (nextScreen) {
          focusHeader(nextScreen);
        }

        return;
      }

      if (direction === "down") {
        const landingCursor = SCREEN_LANDING[currentCursor.screen];

        if (landingCursor.region !== NAV_REGION_ID && getRegionItemCount(landingCursor.region) > 0) {
          focusItem(landingCursor.region, landingCursor.index);
        }
      }

      return;
    }

    const regionConfig = NAVIGATION_GRAPH[currentCursor.region];
    const moveToNeighbor = () => {
      const neighborRegion = regionConfig.neighbors[direction];

      if (!neighborRegion) {
        return;
      }

      if (neighborRegion === NAV_REGION_ID) {
        focusHeader(currentCursor.screen);
        return;
      }

      if (getRegionItemCount(neighborRegion) === 0) {
        return;
      }

      focusItem(neighborRegion, 0);
    };

    const isLocalMove =
      (regionConfig.axis === "vertical" && (direction === "up" || direction === "down")) ||
      (regionConfig.axis === "horizontal" && (direction === "left" || direction === "right"));

    if (isLocalMove) {
      const offset = direction === "up" || direction === "left" ? -1 : 1;
      const itemCount = getRegionItemCount(currentCursor.region);
      const nextIndex = currentCursor.index + offset;

      if (itemCount === 0) {
        focusHeader(currentCursor.screen);
        return;
      }

      if (nextIndex < 0 || nextIndex >= itemCount) {
        moveToNeighbor();
        return;
      }

      focusItem(currentCursor.region, nextIndex);
      return;
    }

    moveToNeighbor();
  }, [focusHeader, focusItem, getRegionItemCount]);

  const screenNavigationApi: ScreenNavigationApi = useMemo(
    () => ({
      enterEdit,
      exitEdit,
      focusItem,
    }),
    [enterEdit, exitEdit, focusItem],
  );

  const forwardKeyToScreen = useCallback((key: NavKey) => {
    const adapter = screenAdapterRef.current;

    if (!adapter || adapter.screen !== stateRef.current.cursor.screen) {
      return false;
    }

    return adapter.onKey({
      api: screenNavigationApi,
      cursor: stateRef.current.cursor,
      key,
    });
  }, [screenNavigationApi]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const key = normalizeNavKey(event.key);

    if (!key) {
      return;
    }

    if (stateRef.current.mode === "EDIT") {
      if (key === "escape") {
        event.preventDefault();
        exitEdit();
      }

      return;
    }

    event.preventDefault();

    if (key === "escape") {
      if (stateRef.current.cursor.region !== NAV_REGION_ID) {
        focusHeader(stateRef.current.cursor.screen);
      }

      return;
    }

    if (key === "up" || key === "down" || key === "left" || key === "right") {
      moveCursor(key);
      return;
    }

    forwardKeyToScreen(key);
  }, [exitEdit, focusHeader, forwardKeyToScreen, moveCursor]);

  const registerScreenNavigation = useCallback((adapter: ScreenNavigationAdapter) => {
    screenAdapterRef.current = adapter;
    reconcileCursor();
  }, [reconcileCursor]);

  const unregisterScreenNavigation = useCallback((screen: ScreenId) => {
    if (screenAdapterRef.current?.screen === screen) {
      screenAdapterRef.current = null;
    }
  }, []);

  const value = useMemo(
    () => ({
      currentScreen: state.cursor.screen,
      cursor: state.cursor,
      enterEdit,
      exitEdit,
      focusItem,
      handleKeyDown,
      isHighlighted,
      mode: state.mode,
      registerScreenNavigation,
      unregisterScreenNavigation,
    }),
    [
      state.cursor,
      state.mode,
      enterEdit,
      exitEdit,
      focusItem,
      handleKeyDown,
      isHighlighted,
      registerScreenNavigation,
      unregisterScreenNavigation,
    ],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const context = useContext(NavigationContext);

  if (!context) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }

  return context;
}

export function useNavigationKeyboard() {
  const { handleKeyDown } = useNavigation();

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);
}

export function useScreenNavigation(adapter: ScreenNavigationAdapter) {
  const { registerScreenNavigation, unregisterScreenNavigation } = useNavigation();
  const adapterRef = useRef(adapter);
  adapterRef.current = adapter;

  useEffect(() => {
    registerScreenNavigation(adapterRef.current);

    return () => {
      unregisterScreenNavigation(adapterRef.current.screen);
    };
  });
}
