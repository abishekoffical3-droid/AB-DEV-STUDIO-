import Link from "next/link";
import { ArrowUpRight, CreditCard, LockKeyhole, QrCode, ShieldCheck, ReceiptText } from "lucide-react";
import { SiteFrame } from "@/components/site-frame";

export const metadata = {
  title: "Secure Payments",
  description: "Payment options and secure checkout information for AB DEV STUDIO customers.",
};

const methods = [
  {
    icon: QrCode,
    number: "01",
    title: "Bank QR payment",
    description: "Pay against an AB DEV STUDIO invoice using the verified bank QR provided with that invoice. Submit the transaction reference for manual confirmation.",
    status: "QR ASSET / INVOICE FLOW REQUIRED",
  },
  {
    icon: CreditCard,
    number: "02",
    title: "Card checkout",
    description: "The planned card flow redirects customers to the payment provider's hosted checkout. Card numbers and security codes will never be collected or stored by this website.",
    status: "MERCHANT ACTIVATION REQUIRED",
  },
];

export default function PaymentsPage() {
  return (
    <SiteFrame
      eyebrow="CUSTOMER CHECKOUT / PAYMENT INFORMATION"
      title="Secure payments, with clear confirmation."
      description="Choose an invoice-backed payment method. We will only mark an order as paid after the bank or payment provider confirms the transaction."
    >
      <section className="pay-security">
        <div className="pay-security-icon"><ShieldCheck size={25}/></div>
        <div>
          <span className="pay-kicker">PAYMENT SECURITY PRINCIPLE</span>
          <h2>Your card details stay with the payment provider.</h2>
          <p>AB DEV STUDIO will not ask you to enter a card number, expiry date, PIN or CVV into a website form or send those details by message.</p>
        </div>
      </section>

      <div className="pay-method-grid">
        {methods.map((method) => {
          const Icon = method.icon;
          return (
            <article className="pay-method" key={method.number}>
              <div className="pay-method-top"><span>{method.number} / PAYMENT METHOD</span><Icon size={22}/></div>
              <h2>{method.title}</h2>
              <p>{method.description}</p>
              <div className="pay-method-status"><i/>{method.status}</div>
            </article>
          );
        })}
      </div>

      <section className="pay-provider">
        <div className="pay-provider-mark"><LockKeyhole size={22}/></div>
        <div>
          <span className="pay-kicker">HOSTED CARD CHECKOUT</span>
          <h2>Provider integration is being prepared.</h2>
          <p>Khalti's published gateway documentation describes hosted web checkout and lists SCT/VISA card payments among its supported methods. Exact card-network availability, including Mastercard, must be confirmed with the merchant provider before it is advertised as available.</p>
          <a href="https://docs.khalti.com/khalti-epayment/" target="_blank" rel="noreferrer">Read payment provider documentation <ArrowUpRight size={14}/></a>
        </div>
      </section>

      <section className="pay-steps">
        <div className="pay-kicker">HOW PAYMENT CONFIRMATION WORKS</div>
        <div className="pay-step-grid">
          <article><b>01</b><h3>Request an invoice</h3><p>Contact the studio with the product or service you want to purchase.</p></article>
          <article><b>02</b><h3>Pay using the invoice</h3><p>Use the payment method and amount shown on your invoice.</p></article>
          <article><b>03</b><h3>Confirmation</h3><p>We verify the provider or bank transaction before confirming the order.</p></article>
        </div>
      </section>

      <div className="pay-contact">
        <div><ReceiptText size={21}/><span>Need a payment invoice or have a transaction question?</span></div>
        <Link href="/contact">Contact the studio <ArrowUpRight size={16}/></Link>
      </div>
      <p className="pay-disclaimer">Online card checkout is not active yet. Do not send money to an unverified account or share card credentials. Payment availability will be announced after merchant approval, secure server configuration and end-to-end testing.</p>
    </SiteFrame>
  );
}
