import Link from "next/link";
import { MEMBERSHIPS_ENABLED } from "@/lib/flags";
import { DocHeader, Fact, H2, P, UL } from "../_components";

export const metadata = { title: "Refund and Cancellation Policy · Lovera" };

/**
 * Written for members and for a payment reviewer: what is refunded, when, how, and how fast.
 * Every number here must match the Terms (which point here) and the membership page.
 * The subscription section is shown only while the web app sells plans (NEXT_PUBLIC_MEMBERSHIPS_ENABLED).
 */
export default function Refunds() {
  return (
    <>
      <DocHeader title="Refund and Cancellation Policy" version="2026-12" updated="11 December 2026" />

      <P>
        This policy is part of our{" "}
        <Link href="/legal/terms" className="text-action underline">
          Terms of Service
        </Link>
        . It covers {MEMBERSHIPS_ENABLED ? "Lovera subscriptions and event tickets" : "Lovera event tickets"} bought on our
        website. It does not reduce any right you have under the law where you live.
      </P>

      <H2>Event tickets (€20)</H2>
      <UL
        items={[
          "If we cancel the event, or move it to another date, time or venue, you get a full refund. If it was moved, you can keep your ticket for the new date instead if you prefer.",
          <>You can cancel your ticket for a full refund up to <Fact name="eventRefundCutoff" /> before the event starts. Email us from the address you bought with.</>,
          <>After that, or if you do not come, the ticket is not refunded, because we have held your place. You can pass it to another adult instead: tell us their name before the event.</>,
          "If we refuse entry or ask someone to leave for breaking the Community Agreement, or because they are under 18 or cannot show ID when asked, the ticket is not refunded.",
          "Tickets for an event on a set date are not covered by the EU 14-day right of withdrawal. The rules above apply instead.",
        ]}
      />

      {MEMBERSHIPS_ENABLED && (
        <>
          <H2>Subscriptions (Matchmaker Pro and Concierge)</H2>
          <UL
            items={[
              "You can cancel at any time in your account, under You → Membership. Cancelling stops the next renewal; your plan keeps working until the end of the period you have already paid for. We do not charge a cancellation fee.",
              <>14-day withdrawal: <Fact name="consumerLaw" />.</>,
              "If we end your paid plan without cause, or you leave because you do not accept a change to our terms, we refund the unused part of the period.",
              "Outside these cases we do not refund part-used periods.",
              "A week in which we cannot offer you a suitable introduction is held as a credit, not lost.",
              "Subscriptions bought through Apple or Google are refunded by them, under their rules. Ask them through your store account.",
            ]}
          />
        </>
      )}

      <H2>How to ask for a refund</H2>
      <P>
        Email <Fact name="supportEmail" /> with the email address you paid with and what
        the payment was for. We reply within two working days.
      </P>

      <H2>How refunds are paid</H2>
      <P>
        Refunds go back to the card or payment method you used, through our payment
        provider, <Fact name="paymentProvider" />. We send them within 14 days of agreeing
        the refund. Your bank may take a few more days to show the money.
      </P>

      <H2>Who we are</H2>
      <P>
        Lovera is operated by <Fact name="entity" />, <Fact name="address" />.
      </P>
    </>
  );
}
