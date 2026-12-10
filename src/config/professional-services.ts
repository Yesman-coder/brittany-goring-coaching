export const professionalServices = [
  {
    id: "business-consulting",
    title: "Business Consulting",
    description:
      "Bring a business decision to the table. Drawing on her experience leading two home-care agencies, Brittany helps you think through operations, team needs, and your next steps.",
    action: "Discuss your business",
    prompt: "What would you like to work on?",
    hint: "Tell Brittany about your business and what you’d like help deciding.",
  },
  {
    id: "cpr-training",
    title: "CPR Training",
    description:
      "Explore CPR training for yourself, your staff, or a community group. Talk with Brittany about who will attend, where you’d like to train, and which dates work for you.",
    action: "Ask about CPR training",
    prompt: "Who is the training for?",
    hint: "Tell Brittany about your group so she can follow up with training options.",
  },
] as const;

export type ProfessionalService = (typeof professionalServices)[number];
