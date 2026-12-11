// Single source of truth for business details.

export const site = {
  // Set to true only when the site is on its real domain and the content has been signed off.
  // While false, every page is noindex so the staging copy can't compete with the real domain.
  live: true,

  url: "https://claimmanagementservices.ie",
  name: "Claim Management Services",
  legalName: "Edmond Walsh",
  homeTitle: "Claim Management Services | Loss Assessor in Ireland",
  description:
    "Loss assessor based in north Leinster. We prepare property insurance claims and negotiate them with your insurer, for homes and businesses across Ireland.",

  phone: "01 524 2980",
  phoneHref: "tel:+35315242980",
  mobile: "087 912 2270",
  mobileHref: "tel:+353879122270",
  textHref: "sms:+353879122270",
  whatsappHref: "https://wa.me/353879122270",
  email: "info@claimmanagementservices.ie",

  address: {
    street: "Johnstown Avenue, Kilpedder",
    locality: "Kilpedder",
    region: "Co. Wicklow",
    postalCode: "",
    country: "IE",
  },
  hours: "Monday to Friday, 8am to 9pm", // Hidden while empty.
  // The same hours for search engines. Change both together.
  openingHours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "21:00" },

  // Wording is fixed by Regulation 71(4) of S.I. 81/2025 and must not have anything added to it.
  regulatoryStatement: "Edmond Walsh, trading as Claim Management Services is regulated by the Central Bank of Ireland",
  centralBankRef: "C48645",
  centralBankUrl: "https://registers.centralbank.ie/FirmDataPage.aspx?firmReferenceNumber=C48645",

  // Regulation 68 requires a schedule of fees on the website. The build fails if live is true and this is empty.
  fees: [
    { service: "First call and visit", fee: "No charge" },
    {
      service: "Preparing and negotiating an insurance claim",
      fee: "10% of the settlement, plus VAT at 23%",
      notes:
        "Due once the claim is settled. If your claim is refused in full, you owe nothing. If part is paid, the fee is on the amount paid.",
    },
    {
      service: "An engineer or other expert, if one is needed",
      fee: "Paid by you",
      notes: "Only appointed with your agreement.",
    },
  ] as { service: string; fee: string; notes?: string }[],

  sameAs: [
    "https://www.facebook.com/claimmanagementservices",
    "https://registers.centralbank.ie/FirmDataPage.aspx?firmReferenceNumber=C48645",
  ],

  // Umami analytics. Leave websiteId empty to disable tracking.
  analytics: {
    umamiScript: "/u/script.js",
    websiteId: "30b80135-c5ff-4c39-918c-d0226a349fb0",
  },
};

if (site.live && site.fees.length === 0) {
  throw new Error(
    "site.fees is empty: a fee schedule must be published before the site goes live (S.I. 81/2025, reg. 68).",
  );
}

export const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Claims" },
  { href: "/who-we-help", label: "Who we help" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/fees", label: "Fees" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
