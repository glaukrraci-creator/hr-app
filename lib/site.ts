// Central place for the public landing page (marketing site). Edit here.
export const site = {
  brand: process.env.NEXT_PUBLIC_BRAND || "HR Portal",
  maker: "Glauk Rraci",
  phoneDisplay: "+383 44 112 011",
  whatsappNumber: "38344112011", // international format, digits only
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  price: { small: "3'900", medium: "5'900", monthly: "69" },
};

const demoText = "Guten Tag, ich interessiere mich für das Betriebsportal und möchte eine Demo anfordern. Wir haben ca. ___ Mitarbeiter.";

export const whatsappUrl = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(demoText)}`;
export const mailUrl = site.email
  ? `mailto:${site.email}?subject=${encodeURIComponent("Demo anfordern: Betriebsportal")}&body=${encodeURIComponent(demoText)}`
  : "";
