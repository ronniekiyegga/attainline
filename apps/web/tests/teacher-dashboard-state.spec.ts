import { expect, test } from "@playwright/test";
import { studentApiUrl, useScenario } from "./support/student-api";

test("switches the teacher's calendar and notification scope with the academic year", async ({ page, request }) => {
  await useScenario(request, "teacher-dashboard");
  await page.goto("/dashboard");
  const calendar = page.getByRole("region", { name: "PERFORMANCE OVERVIEW" });
  const updates = page.getByRole("region", { name: "Performance Signal Alerts" });
  const years = page.getByRole("navigation", { name: "Academic year" });
  await expect(calendar.getByText("October 2026", { exact: true })).toBeVisible();
  await expect(updates.getByRole("link", { name: "VIEW" }).first()).toHaveAttribute("href", "/analytics?year=2026");
  await calendar.getByRole("button", { name: "Next month" }).click();
  await expect(calendar.getByText("November 2026", { exact: true })).toBeVisible();

  await years.locator('a[href$="year=2025"]').click();
  await expect(page).toHaveURL(/year=2025/);
  await expect(calendar.getByText("October 2025", { exact: true })).toBeVisible();
  await expect(updates.getByRole("link", { name: "VIEW" }).first()).toHaveAttribute("href", "/analytics?year=2025");
  await expect(calendar.getByText("Synthetic Year 7 assessment review")).toHaveCount(0);
});

test("rapid navigation keeps the last month and avoids dashboard reloads", async ({ page, request }) => {
  await useScenario(request, "teacher-dashboard");
  await page.goto("/dashboard");
  const calendar = page.getByRole("region", { name: "PERFORMANCE OVERVIEW" });
  const next = calendar.getByRole("button", { name: "Next month" });
  await expect(next).toBeVisible();
  await next.evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  await expect(calendar.getByText("December 2026", { exact: true })).toBeVisible();
  await expect(calendar.getByText("No events this month")).toBeVisible();
  const response = await request.get(`${studentApiUrl}/__calendar-requests`);
  const months: string[] = await response.json();
  expect(months.filter((month) => month.startsWith("2026-10"))).toHaveLength(1);
});

test("restores a failed optimistic receipt and preserves a failed calendar form", async ({ page, request }) => {
  await useScenario(request, "teacher-dashboard-failed-writes");
  await page.goto("/dashboard");
  const updates = page.getByRole("region", { name: "Performance Signal Alerts" });
  const receipts = updates.getByRole("button", { name: "MARK READ" });
  await receipts.first().click();
  await expect(receipts).toHaveCount(2);
  await expect(updates.getByRole("alert")).toHaveText("Notification could not be marked as read.");
  await expect(receipts).toHaveCount(3);

  await page.getByRole("button", { name: "Add event" }).click();
  const dialog = page.getByRole("dialog", { name: "Create calendar event" });
  await dialog.getByLabel("Title").fill("Keep this draft");
  await dialog.getByRole("button", { name: "Save event" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("The calendar could not save this event.");
  await expect(dialog.getByLabel("Title")).toHaveValue("Keep this draft");
});
