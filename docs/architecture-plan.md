# Aide Architecture Plan

## Goal

Build an ASCII-first desktop application with Tauri + React where keyboard navigation is the primary interaction model for core movement and selection. In this document, `cursor` refers to the current highlighted UI target, not necessarily a text caret.

## Product Direction

- The application is a focused local desktop tool.
- The interface is plain-text and ASCII-forward by default.
- Keyboard arrows drive primary navigation across the header, lists, and other simple UI targets.
- More complex interactions can fall back to mouse input.
- The screen should emphasize one area of attention at a time rather than exposing many competing controls.

## Proposed Stack

### Frontend

- React + TypeScript
- A small app-level state layer built with React context and reducers first
- Route-like screen switching managed in-app rather than with a full router initially

### Desktop Shell

- Tauri 2
- Tauri plugin for WebSockets for automation/chat transport

### Storage

- SQLite for on-device persistence
- Tauri Rust layer owns database access and exposes typed commands to the frontend

### Diff Rendering

- `pierre` for git diff rendering in chat workflows

## Core UX Model

## Navigation

Top header options:

- `[01 Plan]`
- `[02 Chat]`
- `[03 Challenge]`
- `[04 Settings]`

Navigation rules:

- On app open, the active screen is `01 Plan`.
- Initial cursor/highlight starts on the `01 Plan` header item.
- `ArrowLeft` and `ArrowRight` move across top-level header items.
- `ArrowDown` enters the active page's first navigable item.
- `ArrowUp` moves back toward the previous navigable region and can return focus to the header.
- Highlight state is global and singular: one highlighted target at a time.
- Mouse interactions are allowed for advanced controls, but keyboard remains the default mental model.

## Screen Layouts

### 01 Plan

Purpose:

- Daily planning
- Lightweight note capture
- Fast keyboard-driven updates

Layout:

```text
<nav />
<h1>01 Plan</h1>

<two-column-layout>
  <column>
    <section-title>todos</section-title>
    <divider />
    [ ] first todo
    [x] completed todo
    <placeholder-input />
  </column>

  <column>
    <section-title>notes</section-title>
    <divider />
    [09:41] note text
    [10:12] another note
    <placeholder-input />
  </column>
</two-column-layout>
```

Behavior:

- Todo rows render with `[ ]` or `[x]`.
- Notes render with `[HH:MM]` followed by note text.
- The first `ArrowDown` from header enters the first todo.
- Vertical navigation moves within the current list.
- Horizontal navigation can move between `todos` and `notes` when both columns have focusable rows.
- Placeholder input should behave like a terminal-style inline composer rather than a standard form-heavy control.

### 02 Chat

Purpose:

- Create and revisit project conversations
- Show conversation list before full message view complexity is added

Layout:

```text
<nav />
<h1>02 Chat</h1>

<column>
  <placeholder-input />
  <section-title>conversations</section-title>
  conversation title
  conversation title
</column>
```

Behavior:

- Input sits above the conversation list.
- Conversation rows are keyboard highlightable.
- Conversation status should be visible in a subtle plain-text form, for example `[WORKING]` or `[READY]`.

### 03 Challenge

Purpose:

- List challenge items and eventually drive diff/review workflows

Layout:

```text
<nav />
<h1>03 Challenge</h1>

<column>
  <section-title>challenges</section-title>
  challenge title
  challenge title
</column>
```

Behavior:

- Start with a simple list screen.
- Reserve detailed challenge panes for a later iteration.
- This screen is a likely integration point for git diff rendering.

### 04 Settings

Purpose:

- Placeholder for future configuration work

Behavior:

- Leave blank for now aside from global shell elements.
- Avoid inventing settings structure before the first product loop is validated.

## Visual System

### Design Fundamentals

- ASCII-focused presentation comes first.
- Buttons are plain text, for example `[submit]`.
- Use dividers, brackets, spacing, and alignment as primary visual structure.
- Avoid decorative UI components that break the terminal-like tone.
- Transition the content so the user is guided toward one active area at a time.

### Loading and Notifications

- Loading indicator uses the braille spinner sequence:
  - `⣾`
  - `⣽`
  - `⣻`
  - `⢿`
  - `⡿`
  - `⣟`
  - `⣯`
  - `⣷`
- Global notifications appear in the top-right area.
- Error format is plain text: `! {error.text}`

## Information Architecture

The app shell should be split into stable global UI and screen-specific content.

### App Shell

Responsibilities:

- Render top navigation
- Own current screen
- Own global cursor/highlight state
- Own notifications and loading surfaces
- Register keyboard event handling

### Screen Modules

- `PlanScreen`
- `ChatScreen`
- `ChallengeScreen`
- `SettingsScreen`

Each screen should expose:

- a render component
- a list of focusable items or a focus descriptor builder
- screen-specific actions for the active highlighted item

## State Architecture

Start simple with a single app store pattern in React, then split only when pressure appears.

### Suggested State Domains

- `ui`
  - current screen
  - global highlighted target
  - loading states
  - notifications
- `plan`
  - todos
  - notes
- `chat`
  - conversations
  - messages
  - active conversation
- `challenge`
  - challenges
  - selected challenge
- `persistence`
  - hydration status
  - last sync/write timestamps

### Highlight Model

Because `cursor` means highlighted target, not always text insertion, the UI should use a structured focus model.

Example conceptual shape:

```ts
type ScreenId = "PLAN" | "CHAT" | "CHALLENGE" | "SETTINGS";

type HighlightTarget =
  | { region: "NAV"; item: "PLAN" | "CHAT" | "CHALLENGE" | "SETTINGS" }
  | { region: "PLAN_TODOS"; itemId: string | "INPUT" }
  | { region: "PLAN_NOTES"; itemId: string | "INPUT" }
  | { region: "CHAT_INPUT" }
  | { region: "CHAT_CONVERSATIONS"; itemId: string }
  | { region: "CHALLENGES"; itemId: string }
  | { region: "SETTINGS" | "EMPTY" };
```

This gives the app a stable way to:

- render highlight styles
- map arrow-key transitions
- trigger context-sensitive actions
- separate keyboard navigation from text entry state

## Data Model

All IDs are UUIDs.

### Tables

```ts
todos {
  id,
  text,
  completed,
  completed_at,
  created_at,
  updated_at
}

notes {
  id,
  text,
  created_at,
  updated_at
}

conversations {
  id,
  title,
  status, // "WORKING" | "READY"
  working_directory,
  snapshot_id,
  created_at,
  updated_at
}

messages {
  id,
  conversation_id,
  source, // "USER" | "LLM"
  text,
  created_at,
  updated_at
}

snapshots {
  id,
  snapshot,
  created_at,
  updated_at
}

// TODO: in progress work -- not ready to pickup
challenges {
    id,
    title,
    is_solved
}
```

### Recommended Additions

To support the current UX more cleanly, consider these likely additions:

- `challenges`
  - not yet defined, but the UI already assumes challenge records exist

## Tauri Boundary

Keep the Rust side responsible for system-facing concerns and the React side responsible for interaction/rendering.

### Rust Responsibilities

- SQLite connection lifecycle
- database migrations
- filesystem access
- git integration
- diff generation hooks
- websocket plugin integration if transport should be native-owned

### React Responsibilities

- rendering
- keyboard navigation
- local interaction state
- optimistic updates where useful
- screen transitions

### API Shape

Prefer a small command surface:

- `list_todos`
- `create_todo`
- `toggle_todo`
- `list_notes`
- `create_note`
- `list_conversations`
- `create_conversation`
- `list_messages`
- `append_message`
- `list_challenges`
- `get_snapshot`

Keep returned payloads typed and close to table/domain models. Any long running work will
push to channels and we emit back to frontend via web sockets. Returns from tauri commands should be very fast.

## Keyboard Interaction Layer

Implement keyboard movement as a dedicated navigation system rather than scattered `onKeyDown` handlers.

### Suggested Responsibilities

- maintain current highlight target
- compute next target from arrow keys
- ignore global movement when text input is actively editing unless an escape rule is triggered
- provide a single source of truth for what is highlighted

### Suggested Rules

- `ArrowLeft` and `ArrowRight`
  - primarily move laterally across nav items or across adjacent columns
- `ArrowUp` and `ArrowDown`
  - move within the current focus region
- `Enter`
  - activates current target
- `Escape`
  - exits active input/editing and returns to non-editing highlight mode

## Initial Component Shape

Suggested frontend structure:

```text
src/
  app/
    AppShell.tsx
    app-state.ts
    navigation.ts
    types.ts
  screens/
    plan/
      PlanScreen.tsx
      TodoList.tsx
      NotesList.tsx
    chat/
      ChatScreen.tsx
    challenge/
      ChallengeScreen.tsx
    settings/
      SettingsScreen.tsx
  components/
    HeaderNav.tsx
    AsciiButton.tsx
    Divider.tsx
    Spinner.tsx
    Notifications.tsx
```

## Delivery Phases

### Phase 1: Shell and Keyboard Foundation

- Replace the default starter UI
- Build app shell and header nav
- Implement global highlight state
- Implement arrow-key navigation across nav + simple lists
- Render static placeholders for all four screens

### Phase 2: Plan Screen

- Add todo list rendering
- Add notes list rendering
- Add inline inputs
- Persist todos and notes with SQLite through Tauri commands

### Phase 3: Chat Foundations

- Add conversation list
- Add conversation creation input
- Add message persistence model
- Define websocket connection lifecycle

### Phase 4: Challenge Foundations

- Define `challenges` data model
- Render challenge list
- Integrate git diff rendering via `pierre`

### Phase 5: Polishing

- Add notification system
- Add loading states and spinner animation
- Improve transition behavior so the active region is visually emphasized
- Add settings once real configuration needs are known

## Risks and Open Questions

- `challenges` data structure is not defined yet, but the UI already reserves a full screen for it.
- The exact boundary between frontend-managed WebSocket logic and Tauri-managed transport is still open.
- Arrow-key behavior inside inline inputs needs explicit rules so editing and navigation do not conflict.
- Snapshot storage shape is underspecified; `snapshot` may need a typed JSON structure rather than a raw blob.
- If chat becomes long-lived or streaming-heavy, a reducer/context approach may need to evolve into a more explicit store.

## Recommended Immediate Next Steps

1. Replace the starter `App.tsx` with an app shell that renders the four top-level sections.
2. Define shared TypeScript types for `ScreenId`, `HighlightTarget`, and core domain entities.
3. Implement a first-pass keyboard navigation reducer before adding real persistence.
4. Add a SQLite schema and Tauri commands for `todos`, `notes`, and `conversations`.
5. Keep `Challenge` and `Settings` intentionally thin until the interaction model is proven on `Plan`.
