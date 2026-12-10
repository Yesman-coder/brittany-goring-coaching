"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleCheck, X } from "lucide-react";
import { site } from "@/config/site";
import type { ProfessionalService } from "@/config/professional-services";
import { businessStages, inquiryLimits as limits, prepareInquiry } from "@/lib/service-inquiry";

const fieldClass = "mt-1.5 w-full rounded-lg border border-pine/45 bg-white px-3.5 py-2.5 text-base text-forest";

export default function ServiceInquiry({ service, online }: { service: ProfessionalService; online: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const attempt = useRef({ payload: "", id: "" });
  const [draft, setDraft] = useState<ReturnType<typeof prepareInquiry> | null>(null);
  const [feedback, setFeedback] = useState("");
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    if (status === "sent" && dialog.current?.open) confirmation.current?.focus();
  }, [status]);

  useEffect(() => { if (draft) previewHeading.current?.focus(); }, [draft]);

  function open() {
    if (status === "sent") setStatus("idle");
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = { ...Object.fromEntries(new FormData(event.currentTarget)), service: service.id };
    let inquiry;
    try {
      inquiry = prepareInquiry(data);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Check your entries.");
      setStatus("error");
      return;
    }
    if (!online) {
      setDraft(inquiry);
      setStatus("idle");
      return;
    }
    const payload = JSON.stringify(data);
    if (payload !== attempt.current.payload) attempt.current = { payload, id: crypto.randomUUID() };
    submitting.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/service-inquiries", {
        method: "POST",
        body: JSON.stringify({ ...data, submissionId: attempt.current.id }),
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok || (await response.json()).accepted !== true) throw new Error("Submission failed");
      form.current?.reset();
      attempt.current = { payload: "", id: "" };
      setStatus("sent");
    } catch {
      setFeedback("Delivery could not be confirmed. Your entries are saved here. Please retry or email Brittany.");
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  const titleId = `${service.id}-inquiry-title`;
  const emailLink = (
    <a className="break-all font-semibold text-pine underline underline-offset-2" href={`mailto:${site.contact.email}?subject=${encodeURIComponent(service.title + " inquiry")}`}>{site.contact.email}</a>
  );

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={open} className={service.id === "business-consulting" ? "btn-honey focus-visible:outline-ivory" : "btn-primary"}>
        {service.action}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} className="service-dialog m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl bg-ivory p-0 text-left text-forest shadow-soft backdrop:bg-forest/70">
        <div className="relative p-6 sm:p-9">
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close inquiry" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-pine hover:bg-sage-soft">
            <X aria-hidden="true" size={20} />
          </button>
          {status === "sent" ? (
            <div className="py-4">
              <CircleCheck className="mb-5 text-pine" aria-hidden="true" size={36} />
              <h2 id={titleId} ref={confirmation} tabIndex={-1} className="font-display text-3xl">Inquiry sent</h2>
              <p className="mt-3 leading-relaxed">Thank you for getting in touch about {service.title.toLowerCase()}. Brittany can reply to the email address you provided.</p>
              <button type="button" onClick={() => dialog.current?.close()} className="btn-primary mt-6">Done</button>
            </div>
          ) : (
            <>
              <span className="eyebrow pr-8">Contact Brittany</span>
              <h2 id={titleId} className="mb-2 mt-4 font-display text-3xl">{service.title}</h2>
              <p className="leading-relaxed text-forest/80">{service.hint}</p>
                <form ref={form} onSubmit={submit} className="mt-6" hidden={Boolean(draft)}>
                  <p className="mb-4 text-sm text-forest/75">Name, email, and a short description are required.</p>
                  <fieldset disabled={status === "sending"} className="grid gap-4 text-sm font-medium sm:grid-cols-2">
                    <label>Your name<input name="name" required maxLength={limits.name} autoComplete="name" className={fieldClass} /></label>
                    <label>Email address<input name="email" required type="email" maxLength={limits.email} autoComplete="email" className={fieldClass} /></label>
                    <label>Organization<input name="organization" maxLength={limits.organization} autoComplete="organization" className={fieldClass} /></label>
                    <label>Phone number<input type="tel" name="phone" maxLength={limits.phone} autoComplete="tel" className={fieldClass} /></label>
                    {service.id === "business-consulting" ? (
                      <label>Business stage<select name="stage" className={fieldClass} defaultValue="">
                        <option value="">Select if applicable</option>
                        {businessStages.map(stage => <option key={stage}>{stage}</option>)}
                      </select></label>
                    ) : (
                      <>
                        <label>Estimated participants<input type="number" min={1} max={99999} step={1} name="groupSize" className={fieldClass} /></label>
                        <label>Training location<input name="city" maxLength={limits.city} placeholder="City or venue" className={fieldClass} /></label>
                      </>
                    )}
                    <label className={service.id === "cpr-training" ? "sm:col-span-2" : ""}>Preferred timing<input name="timing" maxLength={limits.timing} placeholder="e.g. Next month" className={fieldClass} /></label>
                    <label className="sm:col-span-2">{service.prompt}<textarea name="message" required maxLength={limits.message} rows={3} className={`${fieldClass} resize-y`} /></label>
                    <input type="text" name="_gotcha" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
                    {!online && <p className="text-sm font-normal text-forest/75 sm:col-span-2">Review your inquiry, then send it to Brittany from your email app.</p>}
                    <button type="submit" className="btn-primary w-full disabled:opacity-60 sm:col-span-2">{status === "sending" ? "Sending…" : online ? "Send inquiry" : "Review email inquiry"}</button>
                  </fieldset>
                  <span role="status" className="sr-only">{status === "sending" ? "Sending your inquiry" : ""}</span>
                  {status === "error" && <p role="alert" className="mt-3 text-sm text-forest">{feedback} {emailLink}</p>}
                </form>
              {draft && (
                <div className="mt-5 border-t border-pine/20 pt-5">
                  <h3 ref={previewHeading} tabIndex={-1} className="font-display text-xl">Review your inquiry</h3>
                  <dl className="my-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                    {draft.details.map(([label, value]) => <div key={label} className="contents"><dt className="text-pine">{label}</dt><dd className="break-words">{value}</dd></div>)}
                  </dl>
                  <p className="whitespace-pre-wrap break-words">{draft.message}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a className="btn-primary" href={`mailto:${site.contact.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.text)}`}>Open email draft</a>
                    <button className="btn-secondary" type="button" onClick={() => { setDraft(null); requestAnimationFrame(() => form.current?.querySelector("input")?.focus()); }}>Edit details</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
