import { professionalServices } from "../config/professional-services";

export const inquiryLimits = {
  name: 100, email: 254, organization: 120, phone: 40, timing: 100,
  stage: 60, groupSize: 5, city: 100, message: 2000,
};

export const businessStages = ["Planning a business", "Getting established", "Running an established business"];

export function prepareInquiry(data: Record<string, unknown>) {
  const service = professionalServices.find((item) => item.id === data.service);
  if (!service) throw new Error("Choose a service.");
  function field(key: keyof typeof inquiryLimits) {
    const raw = data[key] ?? "";
    if (typeof raw !== "string") throw new Error("Check your entries.");
    const value = raw.trim();
    if (value.length > inquiryLimits[key] || (key !== "message" && /[\r\n]/.test(value))) {
      throw new Error("Check the length and format of your entries.");
    }
    return value;
  }
  const name = field("name");
  const email = field("email");
  const message = field("message");
  if (!name || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    throw new Error("Enter your name, a valid email address, and a short description.");
  }
  const rows = [["Service", service.title], ["Name", name], ["Email", email],
    ["Phone", field("phone")], ["Organization", field("organization")]];
  if (service.id === "business-consulting") {
    const stage = field("stage");
    if (stage && !businessStages.includes(stage)) throw new Error("Choose a business stage.");
    rows.push(["Business stage", stage]);
  } else {
    const count = field("groupSize");
    if (count && !/^[1-9]\d{0,4}$/.test(count)) throw new Error("Enter a group size from 1 to 99999.");
    rows.push(["Estimated participants", count], ["Training location", field("city")]);
  }
  rows.push(["Preferred timing", field("timing")]);
  const details = rows.filter(([, value]) => value);
  const subject = `${service.title} inquiry — ${name}`;
  const text = ["Prospective client", ...details.map(([label, value]) => label + ": " + value),
    "", service.prompt, message].join("\n");
  return { name, email, subject, text, details, prompt: service.prompt, message };
}
