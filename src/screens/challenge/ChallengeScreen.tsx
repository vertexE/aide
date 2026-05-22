import { mockChallenges } from "../../app/mock-challenge-data";
import { ChallengeList } from "./ChallengeList";
import styles from "./ChallengeScreen.module.css";

export function ChallengeScreen() {
  const openChallenges = mockChallenges.filter((challenge) => !challenge.is_solved);
  const solvedChallenges = mockChallenges.filter((challenge) => challenge.is_solved);

  return (
    <section className={styles.challengeScreenSection}>
      <div className={styles.challengeScreenGrid}>
        <ChallengeList challenges={openChallenges} title="open challenges" />
        <ChallengeList challenges={solvedChallenges} title="solved challenges" />
      </div>
    </section>
  );
}
