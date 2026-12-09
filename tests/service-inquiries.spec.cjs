const { test, expect } = require("playwright/test");

const services = [
  { title: "Business Consulting", action: "Discuss your business" },
  { title: "CPR Training", action: "Ask about CPR training" },
];

for (const { title, action } of services) {
  test(`${title} validates, retains a failed inquiry, and submits with the right subject`, async ({ page }) => {
    const submissions = [];
    await page.route("**/api/service-inquiries", async (route) => {
      submissions.push(route.request().postDataJSON());
      const accepted = submissions.length > 1;
      await route.fulfill({ status: accepted ? 200 : 503, json: { accepted } });
    });
    await page.goto("/#professional-services");
    const trigger = page.getByRole("button", { name: action });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: title });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog.getByRole("button", { name: "Send inquiry" }).click();
    await expect(dialog.getByLabel("Your name")).toBeFocused();
    expect(submissions).toHaveLength(0);
    await dialog.getByLabel("Your name").fill("Demo Visitor");
    await dialog.getByLabel("Email address").fill("visitor@example.test");
    await dialog.getByLabel("Organization").fill("Example Studio");
    await dialog.getByLabel("Preferred timing").fill("Next month");
    if (title === "CPR Training") {
      await dialog.getByLabel("Estimated participants").fill("12");
      await dialog.getByLabel("Training location").fill("Philadelphia");
    } else {
      await dialog.getByLabel("Business stage").selectOption("Getting established");
    }
    await dialog.locator("textarea").fill("Please share available dates.");
    await dialog.getByRole("button", { name: "Send inquiry" }).click();
    await expect(dialog.getByRole("alert")).toBeVisible();
    await expect(dialog.locator("textarea")).toHaveValue("Please share available dates.");
    await dialog.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByRole("heading", { name: "Inquiry sent" })).toBeFocused();
    expect(submissions).toHaveLength(2);
    expect(submissions[1]).toMatchObject({
      service: title === "CPR Training" ? "cpr-training" : "business-consulting",
      organization: "Example Studio", timing: "Next month",
      name: "Demo Visitor", email: "visitor@example.test", message: "Please share available dates.",
    });
    expect(submissions[0].submissionId).toBe(submissions[1].submissionId);
    await page.getByRole("button", { name: "Done" }).click();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(dialog.getByLabel("Email address")).toHaveValue("");
  });
}

test("navigation reaches both services and the inquiry fits the viewport", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) await menu.click();
  await page.locator("header").getByRole("link", { name: "Consulting & training" }).click();
  await expect(page).toHaveURL(/#professional-services$/);
  await expect(page.getByRole("heading", { name: "Consulting & training" })).toBeVisible();
  await page.getByRole("button", { name: "Ask about CPR training" }).click();
  const dialog = page.getByRole("dialog", { name: "CPR Training" });
  const bounds = await dialog.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(bounds.height).toBeLessThanOrEqual(page.viewportSize().height);
  await dialog.getByRole("button", { name: "Close inquiry" }).click();
  await expect(dialog).toBeHidden();
});
