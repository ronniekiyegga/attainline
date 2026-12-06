import "server-only";

import { readSessionToken } from "@/features/auth/session";
import { requestApi } from "@/server/attainline-api";
import { calendarEventsSchema } from "./calendar.schema";

export async function getCalendarEvents(from: string, to: string) {
  const result = await requestApi({
    path: "calendar",
    query: { from, to },
    sessionToken: await readSessionToken(),
    schema: calendarEventsSchema,
    expectedStatuses: [400],
  });
  return result.status === "success" ? result.data.items : null;
}
