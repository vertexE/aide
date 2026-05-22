import {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ScreenId } from "../types";

type NavigationContextValue = {
  currentScreen: ScreenId;
  setCurrentScreen: (screen: ScreenId) => void;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ children }: PropsWithChildren) {
  const [currentScreen, setCurrentScreenState] = useState<ScreenId>("PLAN");

  const value = useMemo(
    () => ({
      currentScreen,
      setCurrentScreen: (screen: ScreenId) => {
        if (screen === currentScreen) {
          return;
        }

        setCurrentScreenState(screen);
      },
    }),
    [currentScreen],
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
