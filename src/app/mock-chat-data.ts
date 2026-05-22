import type { Conversation } from "./types";

export const mockConversations: Conversation[] = [
  {
    id: "conversation-01",
    title: "Plan inline keyboard navigation",
    status: "WORKING",
    working_directory: "/Users/jfdenton/tools/aide",
    snapshot_id: null,
    created_at: "2026-05-22T10:02:00.000Z",
    updated_at: "2026-05-22T10:48:00.000Z",
  },
  {
    id: "conversation-02",
    title: "Wire sqlite persistence commands",
    status: "READY",
    working_directory: "/Users/jfdenton/tools/aide",
    snapshot_id: "snapshot-01",
    created_at: "2026-05-22T08:25:00.000Z",
    updated_at: "2026-05-22T09:11:00.000Z",
  },
  {
    id: "conversation-03",
    title: "Prototype challenge diff review surface",
    status: "READY",
    working_directory: "/Users/jfdenton/tools/aide",
    snapshot_id: "snapshot-02",
    created_at: "2026-05-21T18:14:00.000Z",
    updated_at: "2026-05-21T19:02:00.000Z",
  },
];
