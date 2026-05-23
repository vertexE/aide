import { AppProviders } from "./app/AppProviders";
import { useNavigation, useNavigationKeyboard } from "./app/providers/NavigationProvider";
import { SCREENS } from "./app/screens";
import type { ScreenId } from "./app/types";
import { Divider } from "./components/Divider";
import { FooterHelp } from "./components/FooterHelp";
import { NavHeader } from "./components/NavHeader";
import { ChatScreen } from "./screens/chat/ChatScreen";
import { ChallengeScreen } from "./screens/challenge/ChallengeScreen";
import { PlanScreen } from "./screens/plan/PlanScreen";
import { SettingsScreen } from "./screens/settings/SettingsScreen";
import styles from "./App.module.css";

function renderScreen(currentScreen: ScreenId) {
  switch (currentScreen) {
    case "PLAN":
      return <PlanScreen />;
    case "CHAT":
      return <ChatScreen />;
    case "CHALLENGE":
      return <ChallengeScreen />;
    case "SETTINGS":
      return <SettingsScreen />;
    default:
      return null;
  }
}

function AppShell() {
  const { currentScreen } = useNavigation();
  useNavigationKeyboard();

  return (
    <main className={styles.appShell}>
      <NavHeader items={SCREENS} />
      <div className={styles.screenRegion}>{renderScreen(currentScreen)}</div>
      <div className={styles.footerRegion}>
        <Divider />
        <FooterHelp />
      </div>
    </main>
  );
}

function App() {
  return (
    <AppProviders>
      <AppShell />
    </AppProviders>
  );
}

export default App;
