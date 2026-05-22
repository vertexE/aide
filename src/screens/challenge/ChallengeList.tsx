import type { Challenge } from "../../app/types";
import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import styles from "./ChallengeList.module.css";

type ChallengeListProps = {
  challenges: Challenge[];
  title: string;
};

function renderBrailleLevel(value: 1 | 2 | 3) {
  return "▪".repeat(value);
}

export function ChallengeList({ challenges, title }: ChallengeListProps) {
  return (
    <section className={styles.challengeListColumn} aria-label={title}>
      <h2 className={styles.challengeListHeading}>{title}</h2>
      <Divider />

      <div className={styles.challengeListItems}>
        {challenges.map((challenge) => (
          <div className={styles.challengeListRow} key={challenge.id}>
            <span className={styles.challengeListLine}>
              <span>{challenge.title}</span>
              <span className={styles.challengeListMeta}>
                / {renderBrailleLevel(challenge.difficulty)}
              </span>
            </span>
          </div>
        ))}
      </div>

      <AsciiInput aria-label={`${title} input`} placeholder="add challenge" />
    </section>
  );
}
