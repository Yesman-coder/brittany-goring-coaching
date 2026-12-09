"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleCheck, X } from "lucide-react";
import { site } from "@/config/site";
import type { ProfessionalService } from "@/config/professional-services";

const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;
const fieldClass = "mt-1.5 w-full rounded-lg border border-pine/45 bg-white px-3.5 py-2.5 text-base text-forest";

export default function ServiceInquiry({ service }: { service: ProfessionalService }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    if (status === "sent" && dialog.current?.open) confirmation.current?.focus();
  }, [status]);

  function open() {
    if (status === "sent") setStatus("idle");
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !endpoint) return;
    const data = new FormData(event.currentTarget);
    data.set("service", service.title);
    data.set("subject", `${service.title} inquiry for Brittany Goring`);
    submitting.current = true;
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Submission failed");
      form.current?.reset();
      setStatus("sent");
    } catch {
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
      <dialog ref={dialog} aria-labelledby={titleId} className="service-dialog m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl bg-ivory p-0 text-left text-forest shadow-soft backdrop:bg-forest/70">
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
              {endpoint ? (
                <form ref={form} onSubmit={submit} className="mt-6">
                  <fieldset disabled={status === "sending"} className="grid gap-4 text-sm font-medium">
                    <label>Your name<input name="name" required maxLength={120} autoComplete="name" className={fieldClass} /></label>
                    <label>Email address<input name="email" required type="email" maxLength={254} autoComplete="email" className={fieldClass} /></label>
                    <label>{service.prompt}<textarea name="message" required maxLength={4000} rows={3} className={`${fieldClass} resize-y`} /></label>
                    <input type="text" name="_gotcha" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
                    <button type="submit" className="btn-primary w-full disabled:opacity-60">{status === "sending" ? "Sending…" : "Send inquiry"}</button>
                  </fieldset>
                  <span role="status" className="sr-only">{status === "sending" ? "Sending your inquiry" : ""}</span>
                  {status === "error" && <p role="alert" className="mt-3 text-sm text-forest">We couldn’t send your inquiry. Please try again or email {emailLink}.</p>}
                </form>
              ) : (
                <p className="mt-6 border-t border-pine/20 pt-5">Online inquiries are currently unavailable. Email Brittany at {emailLink}.</p>
              )}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
