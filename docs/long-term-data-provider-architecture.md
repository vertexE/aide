# Long Term Data Provider Architecture

## Goal

Define a provider architecture that stays manageable once Aide integrates:

- Tauri command calls
- WebSocket event streams
- SQLite-backed persistence
- optimistic UI updates
- loading and error states

The short version:

- keep React context as the delivery mechanism
- keep reducers for pure state transitions
- do not let providers become giant async god objects
- expose provider methods, not raw `dispatch`, to most consumers

## What We Should Not Do

### 1. Do not replace reducers with `useContext` alone

`useContext` is not a state model. It is only a way to share state.

If we move to context plus many independent setters, we will eventually end up with:

- scattered mutation logic
- weak optimistic update handling
- duplicated reconciliation logic
- components knowing too much about backend behavior

That gets worse once WebSocket messages and command responses can both update the same state.

### 2. Do not put all async logic directly into reducer functions

Reducers should stay pure.

They should not:

- call Tauri commands
- open sockets
- await anything
- generate side effects

Reducers should only take the current state and an action and return the next state.

### 3. Do not expose raw `dispatch` as the main app-facing API long term

Using `dispatch` is fine while scaffolding, but it is not the best long-term surface.

This:

```ts
dispatch({ type: "todos/added" });
dispatch({ type: "todos/toggled", payload: { id } });
```

should eventually become this:

```ts
addTodo();
toggleTodo(id);
```

Why:

- components stay simpler
- async behavior can evolve without changing every consumer
- provider internals remain free to add optimistic writes, retries, and rollback

## Recommended Pattern

For each major state domain:

1. context provides the state and actions
2. reducer handles pure transitions
3. provider methods handle async work
4. WebSocket events dispatch reducer actions
5. Tauri command results dispatch reducer actions

That means the provider is the boundary between UI and infrastructure.

## Recommended Domain Boundaries

Long term, the app should be organized into a small number of domain providers:

- `UiProvider`
- `PlanProvider`
- `ChatProvider`
- `ChallengeProvider`
- possibly `ConnectionProvider` for shared websocket lifecycle if needed

I would not keep separate long-term providers for `TodosProvider` and `NotesProvider` if both are ultimately part of the same backend-backed `plan` domain.

Reason:

- todos and notes likely hydrate together
- plan-level websocket messages may update both
- plan-level loading, syncing, and error state will be shared
- keyboard/focus logic will likely treat them as one screen domain

So long term I recommend:

- merge `TodosProvider` and `NotesProvider` into `PlanProvider`
- keep `ChatProvider` separate
- keep `ChallengeProvider` separate

## Provider Shape

Each provider should expose two things:

- read state
- domain actions

Example:

```ts
type PlanState = {
  todos: Todo[];
  notes: Note[];
  todoDraft: string;
  noteDraft: string;
  isHydrating: boolean;
  isSaving: boolean;
  lastSyncedAt: string | null;
  error: string | null;
};

type PlanActions = {
  hydratePlan: () => Promise<void>;
  setTodoDraft: (value: string) => void;
  setNoteDraft: (value: string) => void;
  addTodo: () => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  addNote: () => Promise<void>;
};

type PlanContextValue = {
  state: PlanState;
  actions: PlanActions;
};
```

This is better than exposing raw `dispatch` because consumers do not need to know how persistence works.

## Internal File Structure

Inside each domain, split code by responsibility.

Example:

```text
src/app/providers/plan/
  PlanProvider.tsx
  plan-reducer.ts
  plan-actions.ts
  plan-types.ts
  plan-selectors.ts
```

Suggested responsibility split:

- `PlanProvider.tsx`
  - owns reducer
  - wires effects
  - subscribes to websocket events
  - exposes state/actions through context
- `plan-reducer.ts`
  - pure transitions only
- `plan-actions.ts`
  - async command calls and optimistic workflows
- `plan-types.ts`
  - local action/state definitions if they outgrow shared app types
- `plan-selectors.ts`
  - derived reads if needed later

This keeps the provider from becoming one very long file.

## How Tauri Commands Should Fit

Tauri commands should be treated as infrastructure calls from provider actions.

Example flow for adding a todo:

1. user presses Enter in the todo input
2. component calls `actions.addTodo()`
3. provider reads current draft from state
4. provider dispatches an optimistic action
5. provider calls Tauri command
6. provider dispatches success or failure action

Example:

```ts
async function addTodo() {
  const text = stateRef.current.todoDraft.trim();

  if (!text) {
    return;
  }

  const tempId = createTempId();

  dispatch({
    type: "plan/todoAddedOptimistic",
    payload: { tempId, text },
  });

  try {
    const savedTodo = await invoke<Todo>("create_todo", { text });

    dispatch({
      type: "plan/todoCreateConfirmed",
      payload: { tempId, savedTodo },
    });
  } catch (error) {
    dispatch({
      type: "plan/todoCreateFailed",
      payload: {
        tempId,
        message: getErrorMessage(error),
      },
    });
  }
}
```

This pattern scales much better than having the component call `invoke(...)` directly.

## How WebSocket Events Should Fit

WebSocket events should also terminate at the provider boundary.

Components should not subscribe to websocket messages directly for domain state.

Example flow:

1. app receives websocket event
2. provider parses event
3. provider dispatches domain action
4. reducer merges event into state

Example:

```ts
type PlanSocketEvent =
  | { type: "todo.created"; todo: Todo }
  | { type: "todo.updated"; todo: Todo }
  | { type: "note.created"; note: Note };

function handlePlanSocketEvent(event: PlanSocketEvent) {
  switch (event.type) {
    case "todo.created":
      dispatch({ type: "plan/todoReceived", payload: event.todo });
      return;
    case "todo.updated":
      dispatch({ type: "plan/todoReceived", payload: event.todo });
      return;
    case "note.created":
      dispatch({ type: "plan/noteReceived", payload: event.note });
      return;
  }
}
```

This matters because command responses and websocket events may arrive in different orders. The reducer becomes the place where reconciliation rules stay explicit.

## Optimistic Update Rules

The app will likely need optimistic updates in several places:

- adding todos
- toggling todos
- adding notes
- creating conversations
- marking challenge state

That means reducers should support actions like:

- `...Optimistic`
- `...Confirmed`
- `...Failed`
- `...Received`

Example:

```ts
type PlanAction =
  | { type: "plan/todoDraftChanged"; payload: string }
  | { type: "plan/todoAddedOptimistic"; payload: { tempId: string; text: string } }
  | { type: "plan/todoCreateConfirmed"; payload: { tempId: string; savedTodo: Todo } }
  | { type: "plan/todoCreateFailed"; payload: { tempId: string; message: string } }
  | { type: "plan/todoReceived"; payload: Todo };
```

This is one of the strongest reasons to keep reducers.

## Loading and Error State

Avoid a single generic `loading: boolean` for complex providers.

Prefer explicit flags that describe the real workflow:

```ts
type ChatState = {
  conversations: Conversation[];
  activeConversationId: string | null;
  draft: string;
  isHydratingConversations: boolean;
  isSendingMessage: boolean;
  isConnectingSocket: boolean;
  lastSyncedAt: string | null;
  error: string | null;
};
```

This prevents one async workflow from masking another.

## Recommendation For Current Providers

### Current `TodosProvider` and `NotesProvider`

Today they are small and reasonable as reducer-backed providers.

For the next stage:

- keep reducer-based state transitions
- stop planning around raw `dispatch` as the public API
- merge them into `PlanProvider` before backend sync complexity grows

### Current `ChatProvider`

`ChatProvider` should remain its own domain.

Long term it will likely own:

- conversations
- messages
- active conversation
- message draft
- websocket connection state for active chat workflows
- streaming status
- snapshots or snapshot references

That is enough complexity to justify a dedicated provider.

### Future `ChallengeProvider`

`ChallengeProvider` should likely own:

- challenge list
- selected challenge
- current diff metadata
- review state
- challenge-specific loading and errors

It should stay separate from chat unless product direction proves those flows are inseparable.

## Example Long-Term App Provider Tree

Recommended shape:

```tsx
<NavigationProvider>
  <UiProvider>
    <PlanProvider>
      <ChatProvider>
        <ChallengeProvider>{children}</ChallengeProvider>
      </ChatProvider>
    </PlanProvider>
  </UiProvider>
</NavigationProvider>
```

That said, nesting too many providers can get noisy. If needed later, an `AppProviders` wrapper can keep the JSX clean while domain ownership remains separate.

## Example Provider API

What components should consume:

```ts
const { state, actions } = usePlan();

actions.setTodoDraft(value);
actions.addTodo();
actions.toggleTodo(id);
```

What components should avoid:

```ts
const { dispatch } = usePlan();

dispatch({ type: "plan/todoDraftChanged", payload: value });
dispatch({ type: "plan/todoAdded" });
```

The first version is easier to evolve once infrastructure gets real.

## Why This Architecture Fits Aide

This app will not stay purely local UI state.

It needs to reconcile:

- local draft state
- backend command responses
- websocket pushes
- persistence timing
- keyboard-driven UI responsiveness

Reducers help because they centralize state transitions.
Context helps because it makes those domain stores available to screens.
Provider action methods help because they isolate side effects and infrastructure.

The winning combination is not:

- reducers instead of context

It is:

- context plus reducers plus provider-owned async actions

## Recommended Next Refactor

Before backend integration gets deeper, I recommend this sequence:

1. merge `TodosProvider` and `NotesProvider` into `PlanProvider`
2. change provider public APIs from raw `dispatch` to named actions
3. split each domain provider into:
   - provider
   - reducer
   - actions
   - types
4. add explicit loading/error/sync state
5. integrate Tauri commands through provider actions
6. integrate websocket events through provider-level subscriptions and reducer dispatches

That will give Aide a stable state architecture before data flow complexity increases.
