import { useState } from "react";
import "./App.css";
import { AsciiInput } from "./components/AsciiInput";
import { Divider } from "./components/Divider";
import { NavHeader } from "./components/NavHeader";
import { PageHeader } from "./components/PageHeader";
import { Spinner } from "./components/Spinner";
import { TextButton } from "./components/TextButton";

const navItems = [
  { index: "01", label: "Plan", active: true },
  { index: "02", label: "Chat" },
  { index: "03", label: "Challenge" },
  { index: "04", label: "Settings" },
];

function App() {
  const [draftTodo, setDraftTodo] = useState("write first todo");
  const [draftNote, setDraftNote] = useState("capture a quick note");

  return (
    <main className="app-shell">
      <NavHeader items={navItems} />

      <section className="app-section">
        <PageHeader
          index="01"
          title="Plan"
          description="Daily planning, lightweight note capture, and fast keyboard-driven updates. This preview is aligned to the architecture plan's shell and ASCII-first component language."
        />
      </section>

      <section className="app-section component-grid">
        <div className="component-card">
          <p className="component-label">spinner</p>
          <Spinner label="connecting to local websocket" />
          <Spinner label="syncing sqlite state" speed={90} />
        </div>

        <div className="component-card">
          <p className="component-label">buttons</p>
          <div className="button-row">
            <TextButton>submit</TextButton>
            <TextButton>cancel</TextButton>
            <TextButton disabled>disabled</TextButton>
          </div>
        </div>

        <div className="component-card">
          <p className="component-label">input</p>
          <AsciiInput
            aria-label="todo input preview"
            value={draftTodo}
            onChange={(event) => setDraftTodo(event.currentTarget.value)}
            placeholder="type todo"
          />
          <AsciiInput
            aria-label="active note input preview"
            autoFocus
            value={draftNote}
            onChange={(event) => setDraftNote(event.currentTarget.value)}
            placeholder="type note"
          />
        </div>

        <div className="component-card">
          <p className="component-label">divider</p>
          <Divider />
          <Divider label="todos" />
          <Divider label="notes" />
        </div>
      </section>
    </main>
  );
}

export default App;
