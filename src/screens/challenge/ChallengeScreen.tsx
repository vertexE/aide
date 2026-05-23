import { useRef } from "react";
import { PLACEHOLDER_ITEM_COUNT } from "../../app/navigation";
import {
  CHALLENGES_OPEN_REGION_ID,
  CHALLENGES_SOLVED_REGION_ID,
  type RegionId,
} from "../../app/navigationRegions";
import { useScreenNavigation } from "../../app/providers/NavigationProvider";
import { mockChallenges } from "../../app/mock-challenge-data";
import { ChallengeList } from "./ChallengeList";
import styles from "./ChallengeScreen.module.css";

export function ChallengeScreen() {
  const openChallenges = mockChallenges.filter((challenge) => !challenge.is_solved);
  const solvedChallenges = mockChallenges.filter((challenge) => challenge.is_solved);
  const openInputRef = useRef<HTMLInputElement>(null);
  const solvedInputRef = useRef<HTMLInputElement>(null);

  useScreenNavigation({
    screen: "CHALLENGE",
    getItemCount: (region: RegionId) => {
      switch (region) {
        case CHALLENGES_OPEN_REGION_ID:
          return openChallenges.length + PLACEHOLDER_ITEM_COUNT;
        case CHALLENGES_SOLVED_REGION_ID:
          return solvedChallenges.length + PLACEHOLDER_ITEM_COUNT;
        default:
          return 0;
      }
    },
    onKey: ({ api, cursor, key }) => {
      if (key !== "enter") {
        return false;
      }

      if (cursor.region === CHALLENGES_OPEN_REGION_ID && cursor.index === openChallenges.length) {
        api.enterEdit(CHALLENGES_OPEN_REGION_ID, openChallenges.length);
        openInputRef.current?.focus();
        return true;
      }

      if (cursor.region === CHALLENGES_SOLVED_REGION_ID && cursor.index === solvedChallenges.length) {
        api.enterEdit(CHALLENGES_SOLVED_REGION_ID, solvedChallenges.length);
        solvedInputRef.current?.focus();
        return true;
      }

      return false;
    },
  });

  return (
    <section className={styles.challengeScreenSection}>
      <div className={styles.challengeScreenGrid}>
        <ChallengeList
          challenges={openChallenges}
          inputRef={openInputRef}
          regionId={CHALLENGES_OPEN_REGION_ID}
          title="open challenges"
        />
        <ChallengeList
          challenges={solvedChallenges}
          inputRef={solvedInputRef}
          regionId={CHALLENGES_SOLVED_REGION_ID}
          title="solved challenges"
        />
      </div>
    </section>
  );
}
