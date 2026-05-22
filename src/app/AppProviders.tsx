import type { PropsWithChildren } from "react";
import { ChatProvider } from "./providers/ChatProvider";
import { NavigationProvider } from "./providers/NavigationProvider";
import { NotesProvider } from "./providers/NotesProvider";
import { TodosProvider } from "./providers/TodosProvider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <NavigationProvider>
      <ChatProvider>
        <TodosProvider>
          <NotesProvider>{children}</NotesProvider>
        </TodosProvider>
      </ChatProvider>
    </NavigationProvider>
  );
}
