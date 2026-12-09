import { prepareInquiry } from "../../../lib/service-inquiry";

export async function POST(request: Request) {
  const respond = (error: string, status: number) => Response.json({ error }, { status });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return respond("Use the website inquiry form.", 415);
  }
  const sizeLimit = 24000;
  if (Number(request.headers.get("content-length")) > sizeLimit) return respond("Inquiry is too large.", 413);
  let inquiry;
  let submissionId;
  try {
    const body = await request.text();
    if (body.length > sizeLimit) return respond("Inquiry is too large.", 413);
    const data = JSON.parse(body);
    if (data._gotcha) return Response.json({ accepted: true });
    submissionId = data.submissionId;
    if (typeof submissionId !== "string" || !/^[a-f0-9-]{36}$/i.test(submissionId)) {
      return respond("Reopen the form and try again.", 400);
    }
    inquiry = prepareInquiry(data);
  } catch {
    return respond("Check your contact details and service request.", 400);
  }
  const key = process.env.RESEND_API_KEY;
  const sender = process.env.RESEND_FROM_EMAIL;
  const recipient = process.env.SERVICE_INQUIRY_TO;
  const formspree = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;
  try {
    if (key && sender && recipient) {
      const result = await fetch("https://api.resend.com/emails", {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(12000),
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json",
          "Idempotency-Key": "service-inquiry/" + submissionId },
        body: JSON.stringify({ from: sender, to: [recipient], reply_to: inquiry.email,
          subject: inquiry.subject, text: inquiry.text }),
      });
      if (result.ok && (await result.json()).id) return Response.json({ accepted: true });
    } else if (formspree && !key && !sender && !recipient) {
      const result = await fetch(formspree, {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(12000),
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ name: inquiry.name, email: inquiry.email, subject: inquiry.subject, message: inquiry.text }),
      });
      if (result.ok) return Response.json({ accepted: true });
    } else {
      return respond("Online delivery is unavailable.", 503);
    }
  } catch {
    // Contact details and provider responses stay out of logs and client errors.
  }
  return respond("Delivery could not be confirmed. Please try again.", 502);
}
