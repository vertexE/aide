import type { RefObject } from "react";
import { PLAN_NOTES_REGION_ID } from "../../app/navigationRegions";
import { useNavigation } from "../../app/providers/NavigationProvider";
import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import type { Note } from "../../app/types";
import { formatDateHeading, formatTime, getDateKey } from "../../utils/dateFormatters";
import styles from "./NotesList.module.css";

type NotesListProps = {
  draft: string;
  inputRef: RefObject<HTMLInputElement>;
  items: Note[];
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
};

export function NotesList({ draft, inputRef, items, onDraftChange, onSubmit }: NotesListProps) {
  const { enterEdit, exitEdit, focusItem, isHighlighted, mode } = useNavigation();

  const sections = items.reduce<
    Array<{
      heading: string;
      key: string;
      noteIds: string[];
    }>
  >((accumulator, note) => {
    const key = getDateKey(note.created_at);
    const section = accumulator.find((entry) => entry.key === key);

    if (section) {
      section.noteIds.push(note.id);
      return accumulator;
    }

    accumulator.push({
      heading: formatDateHeading(note.created_at),
      key,
      noteIds: [note.id],
    });

    return accumulator;
  }, []);

  return (
    <section className={styles.notesListColumn} aria-labelledby="notes-heading">
      <h2 className={styles.notesListHeading} id="notes-heading">
        notes
      </h2>
      <Divider />

      <AsciiInput
        aria-label="Add note"
        isHighlighted={mode === "NAV" && isHighlighted(PLAN_NOTES_REGION_ID, 0)}
        onBlur={exitEdit}
        placeholder="[12:38] add note"
        ref={inputRef}
        onFocus={() => enterEdit(PLAN_NOTES_REGION_ID, 0)}
        value={draft}
        onChange={(event) => onDraftChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
            requestAnimationFrame(() => {
              inputRef.current?.blur();
              exitEdit();
            });
          }
        }}
      />

      <div className={styles.notesListSections}>
        {sections.map((section) => (
          <div className={styles.notesListSection} key={section.key}>
            <p className={styles.notesListSectionHeading}>{section.heading}</p>
            <div className={styles.notesListItems}>
              {section.noteIds.map((noteId) => {
                const noteIndex = items.findIndex((item) => item.id === noteId);
                const note = noteIndex === -1 ? null : items[noteIndex];

                if (!note) {
                  return null;
                }

                return (
                  <button
                    className={`${styles.notesListRow}${
                      isHighlighted(PLAN_NOTES_REGION_ID, noteIndex + 1)
                        ? ` ${styles.notesListRowHighlighted}`
                        : ""
                    }`}
                    key={note.id}
                    onClick={() => focusItem(PLAN_NOTES_REGION_ID, noteIndex + 1)}
                    onFocus={() => focusItem(PLAN_NOTES_REGION_ID, noteIndex + 1)}
                    type="button"
                  >
                    <span className={styles.notesListRowPrefix}>[{formatTime(note.created_at)}]</span>
                    <span>{note.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
