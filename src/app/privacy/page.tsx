import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";
import { STORE } from "@/config/store";

export const metadata: Metadata = { title: "Privacy policy", description: "What NutriNest collects, why, and how you can control it." };

export default function Privacy() {
  return (
    <InfoPage eyebrow="Legal" title="Privacy policy" updated="25 December 2026" intro="We collect only what we need to deliver your order and look after you.">
      <h2>What we collect</h2>
      <ul>
        <li>Your name, mobile number, delivery address and, if you give it, your email, so we can deliver and update you about your order.</li>
        <li>What you ordered and paid, for our accounts and tax records.</li>
        <li>If you create an account, your email address to sign you in.</li>
      </ul>
      <p>Your cart and saved delivery details are stored in your own browser. We don&apos;t use advertising trackers.</p>
      <h2>Orders and payments</h2>
      <p>Orders are placed on WhatsApp. Your order details are shared in that chat, which WhatsApp handles under its own policy. Payment details are agreed with our team in the chat; never share a card number, UPI PIN, OTP or bank password with anyone, including us.</p>
      <h2>Who we share it with</h2>
      <p>Only with the services needed to run the store: WhatsApp (for order chats), our delivery partner (name, phone and address) and our hosting and database providers. We don&apos;t sell your data.</p>
      <h2>How long we keep it</h2>
      <p>Order records are kept for as long as the law requires for tax and accounts (usually 8 years). You can ask us to delete your account at any time.</p>
      <h2>Your rights</h2>
      <p>Under the Digital Personal Data Protection Act, 2023 you can ask to see, correct or erase your personal data, or withdraw consent. Contact our grievance officer on {STORE.grievanceOfficer.email || `WhatsApp or phone, ${STORE.grievanceOfficer.phone}`}.</p>
      <h2>Contact</h2>
      <p>{STORE.seller.legalName}, {STORE.seller.address}. Phone & WhatsApp: {STORE.seller.phone}{STORE.seller.email ? `. Email: ${STORE.seller.email}` : ""}.</p>
    </InfoPage>
  );
}
