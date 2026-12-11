import Link from "next/link";
import { MEMBERSHIPS_ENABLED } from "@/lib/flags";
import { DocHeader, Fact, H2, P, UL } from "../_components";

export const metadata = { title: "Terms of Service · Lovera" };

export default function Terms() {
  return (
    <>
      <DocHeader title="Terms of Service" version="2026-12" updated="11 December 2026" />

      <P>
        Lovera is operated by <Fact name="entity" /> (&ldquo;we&rdquo;), registered
        at <Fact name="address" />. These terms are between you and us. By creating an
        account or buying an event ticket you accept them.
      </P>

      <H2>What we provide</H2>
      <P>
        Lovera is an invite-only introduction service. We offer you between one and
        three introductions a week, chosen for you, each with the reasons behind it. We do
        not provide a browsable directory of people, and there is no way to pay for more
        visibility.
      </P>
      <P>
        We also host small in-person social evenings for singles aged 18 and over in{" "}
        <Fact name="markets" />, sold as individual tickets. Lovera has no adult content and no escort or
        companionship services, and we do not sell access to any particular person.
      </P>
      <P>
        We do not promise you will meet anyone, that anyone will say yes, or that any
        introduction will lead anywhere. What we promise is that everyone in the pool has
        passed the same identity and age check, that your decisions stay private, and that
        we will tell you honestly why each introduction was made.
      </P>

      <H2>Who may use it</H2>
      <UL
        items={[
          "You must be 18 or over, for the service and for our events. We verify this; misrepresenting your age ends the account, and we may ask for ID at the door of an event.",
          "You must be the person in your photos and on your document.",
          "One account per person.",
          <>The service is offered in <Fact name="markets" /> only.</>,
        ]}
      />

      <H2>Your account and your conduct</H2>
      <P>
        You agree to the Community Agreement, which is part of these terms. Breaking it can
        restrict or end your account. Serious matters — threats, sexual violence, anything
        involving a minor, financial exploitation — end it immediately and may be reported
        to the authorities.
      </P>

      <H2>Prices and payment</H2>
      <P>
        All prices are in euro. The price shown at checkout, before you confirm, is the
        whole price you pay. Our current prices are:
      </P>
      {/* Plan prices are listed only while the web app sells plans (NEXT_PUBLIC_MEMBERSHIPS_ENABLED). */}
      <UL
        items={[
          "Verified (free): one introduction a week.",
          ...(MEMBERSHIPS_ENABLED ? ["Matchmaker Pro: €39 a month, or €390 a year.", "Concierge: €89 a month, or €890 a year."] : []),
          "Event ticket: €20 per person. Drinks are not included; guests buy their own.",
        ]}
      />
      <P>
        Card payments on our website are processed by <Fact name="paymentProvider" />. We
        never see or store your full card number.
      </P>

      {MEMBERSHIPS_ENABLED && (
        <>
          <H2>Subscriptions</H2>
          <UL
            items={[
              "A paid plan starts as soon as your payment goes through.",
              "Monthly plans renew every month and yearly plans renew every year, at the price you agreed to, until you cancel. We will tell you before any price change applies to you.",
              "You cancel in your account, under You → Membership. Cancelling stops the next renewal; the plan runs to the end of the period you have paid for.",
              "Where you subscribed through Apple or Google, they take the payment and you manage or cancel the subscription in their account settings, under their refund rules.",
              "A quiet week does not cost you an introduction. Where we cannot offer you anyone who clears your non-negotiables, we hold the credit rather than spending it.",
            ]}
          />
        </>
      )}

      <H2>Event tickets</H2>
      <UL
        items={[
          "A ticket is for one adult, for the event, date, time and venue shown when you buy it. You get an email confirmation at purchase.",
          "Places are limited. Buying a ticket does not promise you will meet any particular person.",
          "The Community Agreement applies at our events. We can refuse entry to, or ask to leave, anyone who is under 18, cannot show ID when asked, or breaks it, and in that case the ticket is not refunded.",
          "Drinks and anything else you order at the venue are between you and the venue.",
        ]}
      />

      <H2>Refunds and cancellations</H2>
      <P>
        The full rules are in our{" "}
        <Link href="/legal/refunds" className="text-action underline">
          Refund and Cancellation Policy
        </Link>
        , which is part of these terms. In short: if we cancel or move an event, you get a
        full refund; you can cancel your own ticket for a full refund up to{" "}
        <Fact name="eventRefundCutoff" /> before it starts
        {MEMBERSHIPS_ENABLED ? (
          <>; and you can cancel a plan at any time, with access running to the end of the period you paid for.</>
        ) : (
          "."
        )}
      </P>
      <P>
        Statutory withdrawal and refund rights, where they apply to you, are unaffected.{" "}
        <Fact name="consumerLaw" />.
      </P>

      <H2>AI, and what it is not allowed to do</H2>
      <P>
        We use AI to turn your interview answers into signals, to draft message
        suggestions, and to translate. Every one of those is a suggestion you approve.
        Nothing is ever sent as your words without you pressing send. AI never decides
        whether to restrict an account; a person does that.
      </P>

      <H2>Your content</H2>
      <P>
        Your photos and words stay yours. You give us the licence we need to run the
        service — to show your profile to people you are introduced to, to deliver your
        messages, and to keep backups — and nothing wider. We do not use your photos in
        advertising. That licence ends when you delete the content, except for copies we
        must keep for safety or legal reasons.
      </P>

      <H2>Ending it</H2>
      <UL
        items={[
          "You can delete your account in the app at any time, with a grace period before erasure.",
          "We can suspend or end an account that breaks these terms or the Community Agreement, or where we must for legal or safety reasons.",
          "Where we end your paid plan without cause, we refund the unused part of the period.",
        ]}
      />

      <H2>Liability</H2>
      <P>
        We are responsible for running the service with reasonable care. We are not
        responsible for what other members say or do, on or off the service, and we are not
        a background-checking service: verification confirms someone is a real adult, not
        that they are safe or honest. Meeting anyone is your decision, and we ask you to
        meet in public and to use the check-in tools.
      </P>
      <P>
        Nothing here limits liability for death or personal injury caused by our
        negligence, for fraud, or for anything else that cannot be limited by law. Subject
        to that, our total liability to you is limited to what you paid us in the twelve
        months before the claim.
      </P>

      <H2>Changes</H2>
      <P>
        We will tell you in the app before these terms change in a way that affects you,
        and ask you to accept the new version. If you do not want to accept it you can
        delete your account and we will refund the unused part of any period you have paid
        for.
      </P>

      <H2>Law</H2>
      <P>
        These terms are governed by the law of <Fact name="governingLaw" />, and the courts of{" "}
        <Fact name="jurisdiction" /> have jurisdiction. If you are a consumer, you keep the
        protection of the mandatory law of the country you live in.
      </P>

      <H2>Contact</H2>
      <P>
        Questions, cancellations and refund requests: <Fact name="supportEmail" />. We
        aim to reply within two working days.
      </P>
      <P>
        <Fact name="entity" />, <Fact name="address" />.
      </P>
    </>
  );
}
