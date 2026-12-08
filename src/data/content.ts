// Text used in more than one place: the home page, How it works, Fees and Guides.

export const steps = [
  {
    name: "You call us",
    text: "Tell us what happened, ideally before you report it to your insurer. There's no obligation.",
  },
  {
    name: "We visit",
    text: "We inspect the damage, read your policy and tell you whether we think the loss is covered.",
  },
  {
    name: "We report the claim",
    text: "We notify your insurer. Policies expect this promptly, so don't wait to call us.",
  },
  {
    name: "We arrange inspections",
    text: "We set up any inspections the claim needs.",
  },
  {
    name: "We prepare the claim",
    text: "We list and price the loss, gather the evidence and prepare the claim papers.",
  },
  {
    name: "We negotiate",
    text: "We negotiate the settlement with the insurer's loss adjuster. You choose whether to accept, and our fee is due once the claim is settled.",
  },
];

export const stages = [
  {
    name: "It's just happened",
    do: [
      "Make sure everyone is safe, and stop the damage getting worse if you can.",
      "Call us before you report it, if you can. If you can't reach us, tell your insurer.",
      "Take photos before anything is moved.",
      "Keep damaged items and every receipt.",
    ],
    us: "We can visit, tell you whether we think it's covered, report it for you and suggest who to call for emergency repairs.",
  },
  {
    name: "A loss adjuster is coming",
    do: [
      "The adjuster acts for your insurer. You can have your own assessor there.",
      "Have your policy, photos and a list of what's damaged ready.",
      "Answer honestly, and don't guess at figures.",
    ],
    us: "We can meet the adjuster with you, or for you, and put the claim together beforehand.",
  },
  {
    name: "I've had an offer",
    do: [
      "You have at least 10 working days to decide.",
      "Check it against real quotes, not just the total.",
      "Ask how much is being held back until repairs are done.",
    ],
    us: "We can go through the offer, show what's missing and negotiate the difference.",
  },
  {
    name: "I've been refused",
    do: [
      "Get the reason in writing, and find the policy clause it relies on.",
      "Answer that reason with evidence, then complain formally.",
      "If that fails, the Financial Services and Pensions Ombudsman is free.",
    ],
    us: "We can check the refusal against your policy and tell you whether it's worth challenging.",
  },
];

export const versus = [
  { q: "Who appoints them?", assessor: "You do", adjuster: "Your insurer does" },
  { q: "Whose interest do they act in?", assessor: "Yours", adjuster: "The insurer's" },
  {
    q: "What do they do?",
    assessor: "Prepare and negotiate your claim",
    adjuster: "Investigate and value it for the insurer",
  },
  { q: "Who pays them?", assessor: "You, from the settlement", adjuster: "Your insurer" },
];

export const problems = [
  {
    name: "Claim refused",
    text: "We check the reason against your policy and answer it with evidence.",
    href: "/services/refused",
  },
  {
    name: "Offer too low",
    text: "We price the work properly and show what has been left out.",
    href: "/services/refused",
  },
  {
    name: "Taking too long",
    text: "We chase the insurer and hold it to the Central Bank's deadlines.",
    href: "/guides/your-rights-home-insurance-claim-ireland",
  },
  {
    name: "Told you're underinsured",
    text: "We check the rebuilding figure the insurer used before you accept a cut.",
    href: "/guides/underinsurance-average-clause",
  },
];

export const feeSummary =
  "10% of the settlement plus VAT, due once the claim is settled. If it is refused, you owe us nothing.";

// Must appear wherever the benefits do, in type at least as large (S.I. 81/2025, reg. 80).
export const weigh =
  "You pay our fee yourself, so it reduces what you're left with. Nobody can guarantee a higher settlement. You can also make the claim yourself, and for a small, simple one that is often the better choice.";

export const faqs = [
  {
    q: "Do I need a loss assessor?",
    a: "Not always. A small, simple claim is often easy to handle yourself. We're most useful when the damage is serious, you've had to move out, or the insurer has refused the claim or offered less than you expected.",
  },
  {
    q: "Will my insurer deal with you?",
    a: "Yes. Once you ask in writing, your insurer has to deal with the person you appoint. It also has to tell you that you can appoint a loss assessor at your own expense.",
  },
  {
    q: "I've already started my claim. Is it too late?",
    a: "No. You can appoint us at any stage before you accept a final settlement. Calling before the insurer's loss adjuster visits gives us the most time to prepare.",
  },
  {
    q: "Can you organise emergency repairs?",
    a: "We don't carry them out or arrange them ourselves, but we can tell you who to call for boarding up, drying out or making a building safe.",
  },
  {
    q: "What do you charge?",
    a: "10% of the settlement plus VAT, due once the claim is settled. If the claim is refused, you owe us nothing.",
  },
  {
    q: "Who gets paid when the claim settles?",
    a: "The insurer pays you, and you then pay us our fee.",
  },
  {
    q: "How long does a claim take?",
    a: "It depends on the damage. A simple claim may settle in weeks, but it can take longer. A serious fire or subsidence claim can take many months, sometimes much longer.",
  },
  {
    q: "Will claiming put up my premium?",
    a: "It can. Each insurer sets its own prices, and a claim may raise your premium at renewal or reduce a no claims discount. If the damage is not much more than your excess, talk to your broker before you claim.",
  },
  {
    q: "Can I throw out damaged things?",
    a: "Not yet, if you can help it. Damaged items are evidence, and the insurer may want to see them. If something has to go for safety or hygiene, photograph it first, write down what it was and tell your insurer.",
  },
  {
    q: "Can I use my own builder?",
    a: "Often, yes. Some policies let the insurer choose between paying you and arranging the repair itself, and some pay differently if you don't use the insurer's contractors. Check your policy and ask before work starts.",
  },
  {
    q: "Will insurance pay for somewhere to stay?",
    a: "Many home policies do if your house can't be lived in, usually up to a limit. Ask your insurer before you book anything, and keep every receipt.",
  },
];

// Real client reviews only. Each needs the client's consent, their name and the date (reg. 85).
// The home page section stays hidden while this is empty.
export const reviews: { quote: string; name: string; place?: string; date: string }[] = [];
