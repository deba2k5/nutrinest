import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/icons";
import { InfoPage } from "@/components/info-page";
import { STORE } from "@/config/store";

export const metadata: Metadata = { title: "Contact us", description: "Contact NutriNest in Kolkata by WhatsApp or phone on +91 62902 77345. Seller, ABO ID and grievance officer details." };

export default function Contact() {
  const s = STORE.seller;
  const g = STORE.grievanceOfficer;
  return (
    <InfoPage eyebrow="Contact" title="We're here to help" intro="The quickest way to reach us is WhatsApp. Please have your order number ready if you're asking about an order.">
      <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn not-prose mb-6 bg-[#1f8f4e] text-white hover:bg-[#187a41]">
        <WhatsAppIcon /> Chat on WhatsApp
      </a>
      <h2>Seller</h2>
      <p>
        <strong className="text-ink">{s.legalName}</strong>
        <br />
        {s.address}
        <br />
        Phone & WhatsApp: <a className="text-leaf-700 underline" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a>
        {s.email && (
          <>
            <br />
            Email: <a className="text-leaf-700 underline" href={`mailto:${s.email}`}>{s.email}</a>
          </>
        )}
        <br />
        Amway Business Owner (ABO) ID: {s.aboId}
        {s.gstin && (
          <>
            <br />
            GSTIN: {s.gstin}
          </>
        )}
      </p>
      <h2>Grievance officer</h2>
      <p>
        As required under the Consumer Protection (E-Commerce) Rules, 2020, you can raise a complaint with our grievance officer. We acknowledge complaints within 48 hours and aim to resolve them within one month.
      </p>
      <p>
        <strong className="text-ink">{g.name}</strong>, {g.designation}
        <br />
        {g.address}
        <br />
        Phone & WhatsApp: <a className="text-leaf-700 underline" href={`tel:${g.phone.replace(/[^\d+]/g, "")}`}>{g.phone}</a>
        {g.email && (
          <>
            <br />
            Email: <a className="text-leaf-700 underline" href={`mailto:${g.email}`}>{g.email}</a>
          </>
        )}
        <br />
        Hours: {g.hours}
      </p>
    </InfoPage>
  );
}
