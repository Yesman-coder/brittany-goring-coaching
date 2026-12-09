import { BriefcaseBusiness, HeartPulse } from "lucide-react";
import { professionalServices } from "@/config/professional-services";
import ServiceInquiry from "./ServiceInquiry";

export default function ProfessionalServices() {
  const { RESEND_API_KEY, RESEND_FROM_EMAIL, SERVICE_INQUIRY_TO, NEXT_PUBLIC_FORMSPREE_ENDPOINT } = process.env;
  const resendSelected = Boolean(RESEND_API_KEY || RESEND_FROM_EMAIL || SERVICE_INQUIRY_TO);
  const online = resendSelected ? Boolean(RESEND_API_KEY && RESEND_FROM_EMAIL && SERVICE_INQUIRY_TO) : Boolean(NEXT_PUBLIC_FORMSPREE_ENDPOINT);
  return (
    <section id="professional-services" aria-labelledby="professional-heading" className="scroll-mt-20 bg-ivory py-20 md:py-28">
      <div className="container-page">
        <span className="eyebrow">Professional services</span>
        <h2 id="professional-heading" className="mt-5 text-display-lg text-balance">Consulting &amp; training</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {professionalServices.map((service) => {
            const consulting = service.id === "business-consulting";
            const Icon = consulting ? BriefcaseBusiness : HeartPulse;
            return (
              <article key={service.id} className={`flex flex-col rounded-2xl border px-7 py-8 sm:p-10 ${consulting ? "border-forest bg-forest text-ivory" : "border-pine/15 bg-sage-soft text-forest"}`}>
                <span className={`mb-8 flex h-12 w-12 items-center justify-center rounded-full border ${consulting ? "border-honey/60 text-honey-soft" : "border-pine/35 text-pine"}`}>
                  <Icon aria-hidden="true" size={23} strokeWidth={1.6} />
                </span>
                <h3 className="font-display text-3xl font-medium">{service.title}</h3>
                <p className={`mb-8 mt-3 max-w-lg flex-1 leading-relaxed ${consulting ? "text-ivory/85" : "text-forest/80"}`}>{service.description}</p>
                <div className={`border-t pt-6 ${consulting ? "border-ivory/15" : "border-pine/20"}`}>
                  <ServiceInquiry service={service} online={online} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
