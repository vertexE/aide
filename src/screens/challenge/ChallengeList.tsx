import type { RefObject } from "react";
import type { Challenge } from "../../app/types";
import { useNavigation } from "../../app/providers/NavigationProvider";
import type { RegionId } from "../../app/navigationRegions";
import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import styles from "./ChallengeList.module.css";

type ChallengeListProps = {
  challenges: Challenge[];
  inputRef: RefObject<HTMLInputElement>;
  regionId: RegionId;
  title: string;
};

function renderBrailleLevel(value: 1 | 2 | 3) {
  return "▪".repeat(value);
}

export function ChallengeList({ challenges, inputRef, regionId, title }: ChallengeListProps) {
  const { enterEdit, exitEdit, focusItem, isHighlighted, mode } = useNavigation();

  return (
    <section className={styles.challengeListColumn} aria-label={title}>
      <h2 className={styles.challengeListHeading}>{title}</h2>
      <Divider />

      <div className={styles.challengeListItems}>
        {challenges.map((challenge, index) => {
          return (
            <button
              className={`${styles.challengeListRow}${
                isHighlighted(regionId, index) ? ` ${styles.challengeListRowHighlighted}` : ""
              }`}
              key={challenge.id}
              onClick={() => focusItem(regionId, index)}
              onFocus={() => focusItem(regionId, index)}
              type="button"
            >
              <span className={styles.challengeListLine}>
                <span>{challenge.title}</span>
                <span className={styles.challengeListMeta}>
                  / {renderBrailleLevel(challenge.difficulty)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <AsciiInput
        aria-label={`${title} input`}
        isHighlighted={mode === "NAV" && isHighlighted(regionId, challenges.length)}
        onBlur={exitEdit}
        onFocus={() => enterEdit(regionId, challenges.length)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            requestAnimationFrame(() => {
              inputRef.current?.blur();
              exitEdit();
            });
          }
        }}
        placeholder="add challenge"
        ref={inputRef}
      />
    </section>
  );
}
