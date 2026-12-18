import Link from "next/link";
import { Fact, H2, P, UL } from "../_components";
import { FACTS } from "../_facts";

export const metadata = { title: "Lovera support" };

/**
 * The support URL both stores ask for. Public and outside the member shell, like the rest of
 * /legal, so a reviewer or someone who cannot sign in can read it. Every address on it comes from
 * `_facts.ts`; nothing here is a contact detail typed into the page.
 */
export default function SupportPage() {
  const support = FACTS.supportEmail.value;

  return (
    <>
      <h1 className="mb-4 text-3xl font-bold text-ink">Lovera support</h1>
      <P>
        If something is not working, or you have a question about your account, write to us at{" "}
        {support ? (
          <a className="text-action underline" href={`mailto:${support}?subject=Lovera%20support`}>
            {support}
          </a>
        ) : (
          <Fact name="supportEmail" />
        )}
        {" "}from the email address you use for Lovera.
        Please don&apos;t send your sign-in code or an identity document by email.
      </P>

      <H2>If you feel unsafe</H2>
      <P>
        If you are in immediate danger, call the emergency services first (112 in Italy). To report
        someone, open the conversation or the date and tap Report, or use the Safety centre in the
        app under You. Reports are read by people, and the person you report is never told who
        reported them. For a safety concern you can&apos;t raise in the app, write to{" "}
        <Fact name="safetyEmail" />.
      </P>

      <H2>Common questions</H2>
      <UL
        items={[
          <>
            <strong>I didn&apos;t get my sign-in code.</strong> Codes expire after ten minutes. Check
            your spam folder, then ask for a new one from the sign-in screen.
          </>,
          <>
            <strong>Delete my account.</strong> In the app, open You and tap Delete my account. You
            can also <Link href="/legal/delete-account" className="text-action underline">request deletion on the web</Link>.
          </>,
          <>
            <strong>Get a copy of my data.</strong> Open You → Consents and data in the app, or write to{" "}
            <Fact name="privacyEmail" />.
          </>,
          <>
            <strong>Cancel a subscription bought through Apple or Google.</strong> Those are managed
            in your App Store or Google Play subscription settings. Plans bought on our website are
            cancelled under You → Membership.
          </>,
          <>
            <strong>Refunds.</strong> See our{" "}
            <Link href="/legal/refunds" className="text-action underline">Refund and Cancellation Policy</Link>.
          </>,
        ]}
      />

      <H2>The documents</H2>
      <P>
        <Link href="/legal/terms" className="text-action underline">Terms of Service</Link>,{" "}
        <Link href="/legal/privacy" className="text-action underline">Privacy Notice</Link> and{" "}
        <Link href="/legal/community" className="text-action underline">Community Agreement</Link>.
      </P>
    </>
  );
}
