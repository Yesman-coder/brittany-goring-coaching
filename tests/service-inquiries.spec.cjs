const { test, expect } = require("playwright/test");

const services = [
  { title: "Business Consulting", action: "Discuss your business" },
  { title: "CPR Training", action: "Ask about CPR training" },
];

for (const { title, action } of services) {
  test(`${title} validates, retains a failed inquiry, and submits with the right subject`, async ({ page }) => {
    const submissions = [];
    await page.route("**/__test_inquiry", async (route) => {
      const request = route.request();
      const data = await new Response(request.postDataBuffer(), {
        headers: { "content-type": request.headers()["content-type"] },
      }).formData();
      submissions.push(Object.fromEntries(data));
      await route.fulfill({ status: submissions.length === 1 ? 503 : 200, json: {} });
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
    await dialog.locator("textarea").fill("Please share available dates.");
    await dialog.getByRole("button", { name: "Send inquiry" }).click();
    await expect(dialog.getByRole("alert")).toBeVisible();
    await expect(dialog.locator("textarea")).toHaveValue("Please share available dates.");
    await dialog.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByRole("heading", { name: "Inquiry sent" })).toBeFocused();
    expect(submissions).toHaveLength(2);
    expect(submissions[1]).toMatchObject({
      service: title, subject: title + " inquiry for Brittany Goring",
      name: "Demo Visitor", email: "visitor@example.test", message: "Please share available dates.",
    });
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
