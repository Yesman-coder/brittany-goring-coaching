export const professionalServices = [
  {
    id: "business-consulting",
    title: "Business Consulting",
    description:
      "Bring a business decision to the table. Drawing on her experience leading two home-care agencies, Brittany helps you think through operations, team needs, and your next steps.",
    action: "Discuss your business",
    prompt: "What would you like to work on?",
    hint: "Tell Brittany a little about your business and the decision or challenge in front of you.",
  },
  {
    id: "cpr-training",
    title: "CPR Training",
    description:
      "Explore CPR training for yourself, your staff, or a community group. Talk with Brittany about who will attend, where you’d like to train, and which dates work for you.",
    action: "Ask about CPR training",
    prompt: "Who is the training for?",
    hint: "Include your group size, location, and preferred dates if you know them.",
  },
] as const;

export type ProfessionalService = (typeof professionalServices)[number];
