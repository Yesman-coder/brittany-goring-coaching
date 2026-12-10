import { test, expect } from "playwright/test";
import { POST } from "../src/app/api/service-inquiries/route";

test("Resend receives the lead profile and replies go to the prospect", async () => {
  const originalFetch = globalThis.fetch;
  const config = { RESEND_API_KEY: "test-only", RESEND_FROM_EMAIL: "site@example.test", SERVICE_INQUIRY_TO: "owner@example.test" };
  const original = { ...process.env };
  const input = { service: "cpr-training", name: "Jamie", email: "jamie@example.test", organization: "Example Studio",
    groupSize: "12", city: "Philadelphia", timing: "Next month", message: "Training for our staff.",
    submissionId: "45ed55ce-25af-4372-b35e-f5aed81e1974", to: "ignored@example.test" };
  const send = (data: object) => POST(new Request("http://localhost/api/service-inquiries", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  }));
  try {
    Object.assign(process.env, config);
    let calls = 0;
    globalThis.fetch = async (url, options) => {
      calls++;
      expect(url).toBe("https://api.resend.com/emails");
      expect(new Headers(options?.headers).get("Idempotency-Key")).toContain(input.submissionId);
      const email = JSON.parse(String(options?.body));
      expect(email).toMatchObject({ from: config.RESEND_FROM_EMAIL, to: [config.SERVICE_INQUIRY_TO], reply_to: input.email });
      expect(email.subject).toBe("CPR Training inquiry — Jamie");
      for (const line of ["Organization: Example Studio", "Estimated participants: 12", "Training location: Philadelphia", "Preferred timing: Next month", input.message]) expect(email.text).toContain(line);
      return Response.json({ id: "accepted-test-message" });
    };
    expect((await send({ ...input, email: "invalid" })).status).toBe(400);
    expect((await send({ ...input, groupSize: "-1" })).status).toBe(400);
    expect((await send({ ...input, _gotcha: "bot" })).status).toBe(200);
    expect(calls).toBe(0);
    expect((await send(input)).status).toBe(200);
    expect(calls).toBe(1);
    globalThis.fetch = async () => Response.json({}, { status: 403 });
    expect((await send(input)).status).toBe(502);
    delete process.env.RESEND_API_KEY;
    expect((await send(input)).status).toBe(503);
    delete process.env.RESEND_FROM_EMAIL;
    delete process.env.SERVICE_INQUIRY_TO;
    process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT = "https://example.invalid/form";
    globalThis.fetch = async (url, options) => {
      expect(url).toBe(process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT);
      const email = JSON.parse(String(options?.body));
      expect(email.message).toContain("Business stage: Getting established");
      expect(email.message).not.toContain("Estimated participants");
      return Response.json({ ok: true });
    };
    expect((await send({ ...input, service: "business-consulting", stage: "Getting established" })).status).toBe(200);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of [...Object.keys(config), "NEXT_PUBLIC_FORMSPREE_ENDPOINT"]) {
      if (original[key] === undefined) delete process.env[key]; else process.env[key] = original[key];
    }
  }
});
