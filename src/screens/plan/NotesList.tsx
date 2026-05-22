import { AsciiInput } from "../../components/AsciiInput";
import { Divider } from "../../components/Divider";
import { useNotes } from "../../app/providers/NotesProvider";
import styles from "./NotesList.module.css";

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/New_York",
  }).format(new Date(value));
}

function getOrdinalSuffix(day: number) {
  if (day >= 11 && day <= 13) {
    return "th";
  }

  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

function formatDateHeading(value: string) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "America/New_York",
  }).formatToParts(date);
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const dayValue = Number(parts.find((part) => part.type === "day")?.value ?? "0");

  return `${month} ${dayValue}${getOrdinalSuffix(dayValue)}`;
}

function getDateKey(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(value));
}

export function NotesList() {
  const { items, draft, dispatch } = useNotes();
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
        placeholder="[12:38] add note"
        value={draft}
        onChange={(event) =>
          dispatch({
            type: "notes/draftChanged",
            payload: event.currentTarget.value,
          })
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            dispatch({ type: "notes/added" });
          }
        }}
      />

      <div className={styles.notesListSections}>
        {sections.map((section) => (
          <div className={styles.notesListSection} key={section.key}>
            <p className={styles.notesListSectionHeading}>{section.heading}</p>
            <div className={styles.notesListItems}>
              {section.noteIds.map((noteId) => {
                const note = items.find((item) => item.id === noteId);

                if (!note) {
                  return null;
                }

                return (
                  <div className={styles.notesListRow} key={note.id}>
                    <span className={styles.notesListRowPrefix}>[{formatTime(note.created_at)}]</span>
                    <span>{note.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
