import { expect, test } from "@playwright/test";
import { studentApiUrl, useScenario } from "./support/student-api";

test.use({ timezoneId: "America/Los_Angeles" });

test("distinguishes calendar request failure from a successfully loaded empty month", async ({ page, request }) => {
  await useScenario(request, "teacher-dashboard-calendar-unavailable");
  await page.goto("/dashboard");
  const calendar = page.getByRole("region", { name: "PERFORMANCE OVERVIEW" });
  await expect(calendar.getByRole("alert")).toHaveText("Calendar events could not be loaded.");
  await expect(calendar.getByText("No events this month")).toHaveCount(0);

  await calendar.getByRole("button", { name: "Next month" }).click();
  await expect(calendar.getByText("No events this month")).toBeVisible();
  await expect(calendar.getByRole("alert")).toHaveCount(0);

  await calendar.getByRole("button", { name: "Previous month" }).click();
  await expect(calendar.getByRole("alert")).toHaveText("Calendar events could not be loaded.");
  await expect(calendar.getByText("No events this month")).toHaveCount(0);
});

test("shows events overlapping the UTC month and uses the selected local date on create", async ({ page, request }) => {
  await useScenario(request, "teacher-dashboard-calendar-boundary");
  await page.goto("/dashboard");
  const calendar = page.getByRole("region", { name: "PERFORMANCE OVERVIEW" });
  await expect(calendar.getByRole("heading", { name: "Overlapping month boundary" })).toBeVisible();
  await expect(calendar.getByText("1 event in this month")).toBeVisible();
  await expect(calendar.getByText("Ends at October midnight")).toHaveCount(0);
  await expect(calendar.getByText("Starts at November midnight")).toHaveCount(0);

  await calendar.getByRole("button", { name: "1 October 2026", exact: true }).click();
  await calendar.getByRole("button", { name: "Add event" }).click();
  const dialog = page.getByRole("dialog", { name: "Create calendar event" });
  await expect(dialog.getByLabel("Starts")).toHaveValue("2026-10-01T15:30");
  await expect(dialog.getByLabel("Ends")).toHaveValue("2026-10-01T16:15");
});

test("does not request calendar data for a headteacher dashboard", async ({ page, request }) => {
  await useScenario(request, "populated");
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: /Welcome Back, Headteacher/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "PERFORMANCE OVERVIEW" })).toHaveCount(0);
  const response = await request.get(`${studentApiUrl}/__calendar-requests`);
  expect(await response.json()).toEqual([]);
});
