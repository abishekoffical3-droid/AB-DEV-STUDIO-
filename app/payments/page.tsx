import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CreditCard, LockKeyhole, QrCode, ShieldCheck, ReceiptText } from "lucide-react";
import { SiteFrame } from "@/components/site-frame";

export const metadata = {
  title: "Secure Payments",
  description: "Bank QR payment information and secure hosted card checkout plans for AB DEV STUDIO customers.",
};

export default function PaymentsPage() {
  return (
    <SiteFrame
      eyebrow="CUSTOMER CHECKOUT / PAYMENT INFORMATION"
      title="Secure payments, with clear confirmation."
      description="Use the bank QR only for an invoice issued by AB DEV STUDIO. Orders are marked paid only after the bank transaction is independently verified."
    >
      <section className="pay-security">
        <div className="pay-security-icon"><ShieldCheck size={25}/></div>
        <div>
          <span className="pay-kicker">PAYMENT SECURITY PRINCIPLE</span>
          <h2>Your card details stay with the payment provider.</h2>
          <p>AB DEV STUDIO will never ask you to enter a card number, expiry date, PIN or CVV into a website form or send those details by message.</p>
        </div>
      </section>

      <section className="pay-method pay-bank-live">
        <div className="pay-method-top"><span>01 / BANK QR PAYMENT</span><QrCode size={22}/></div>
        <h2>Laxmi Sunrise Bank</h2>
        <p>Scan the official account QR below from your banking app. Before confirming, check the account holder shown by your banking app and pay only the exact amount on your AB DEV STUDIO invoice.</p>
        <div className="pay-qr-frame">
          <Image src="/payments/laxmi-sunrise-qr.svg" alt="AB DEV STUDIO bank payment QR for Laxmi Sunrise Bank" width={360} height={360} priority />
        </div>
        <p className="pay-qr-note"><b>Important:</b> The QR is linked to the account holder shown by your banking app. Confirm the recipient name before sending money. Do not pay without an invoice or order reference.</p>
        <a className="pay-qr-download" href="/payments/laxmi-sunrise-qr.svg" download>Open / save bank QR <ArrowUpRight size={15}/></a>
      </section>

      <section className="pay-method">
        <div className="pay-method-top"><span>02 / CARD CHECKOUT</span><CreditCard size={22}/></div>
        <h2>Visa / Mastercard hosted checkout</h2>
        <p>Card checkout is not active yet. We are preparing a provider-hosted payment flow so card details are entered only on the provider's secure checkout page, never on AB DEV STUDIO.</p>
        <div className="pay-method-status"><i/> MERCHANT APPROVAL & PROVIDER VERIFICATION REQUIRED</div>
      </section>

      <section className="pay-provider">
        <div className="pay-provider-mark"><LockKeyhole size={22}/></div>
        <div>
          <span className="pay-kicker">PAYMENT CONFIRMATION</span>
          <h2>Payment is confirmed after verification.</h2>
          <p>For QR payments, keep the bank transaction reference and send it with your invoice number through our contact page. A screenshot alone is not proof of payment. Paid downloads and licenses remain locked until the transaction is verified by the account holder or bank.</p>
          <a href="https://docs.khalti.com/khalti-epayment/" target="_blank" rel="noreferrer">Payment provider documentation <ArrowUpRight size={14}/></a>
        </div>
      </section>

      <section className="pay-steps">
        <div className="pay-kicker">HOW TO PAY</div>
        <div className="pay-step-grid">
          <article><b>01</b><h3>Get an invoice</h3><p>Contact the studio and receive an invoice with the exact amount and order reference.</p></article>
          <article><b>02</b><h3>Scan and confirm</h3><p>Check the recipient shown in your banking app, then pay the invoice amount.</p></article>
          <article><b>03</b><h3>Verify the transfer</h3><p>Share the transaction reference. We confirm it before activating a purchase or license.</p></article>
        </div>
      </section>

      <div className="pay-contact">
        <div><ReceiptText size={21}/><span>Need an invoice or help with a bank transfer?</span></div>
        <Link href="/contact">Contact the studio <ArrowUpRight size={16}/></Link>
      </div>
      <p className="pay-disclaimer">Never share your banking password, card PIN, CVV or one-time password with anyone. If your bank app displays an unexpected recipient, cancel the transfer and contact the studio.</p>
    </SiteFrame>
  );
}
