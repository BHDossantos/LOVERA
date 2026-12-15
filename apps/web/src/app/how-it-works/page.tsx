import type { Metadata } from "next";
import Link from "next/link";
import { Card, Hero, LinkButton } from "@/components/ui";
import { FACTS } from "../legal/_facts";

export const metadata: Metadata = {
  title: "How Lovera works · Lovera",
  description:
    "Verified introductions and small in-person evenings for singles in Rome. What happens at each step, what it costs, and how cancelling and refunds work.",
  alternates: { canonical: "/how-it-works" },
};

/**
 * A public explainer a visitor can read before handing over an email address.
 *
 * The people we compete with are judged hardest on surprises: Timeleft's Trustpilot reviews are
 * mostly about renewals, refunds and what an evening actually costs, while its App Store listing
 * wins people over with four plain steps. So this page says what happens, in order, and answers
 * the money questions up front. Every statement here is already promised on the welcome page,
 * the Terms or the Refund policy; nothing new is promised on this page.
 */

const INTRO_STEPS: { title: string; body: string }[] = [
  {
    title: "Sign in and start your Dating Blueprint",
    body: "Sign in with a one-time code sent to your email. Verification and the Blueprint take about ten minutes.",
  },
  {
    title: "Get verified",
    body: "Identity and 18+ checks happen before anyone enters the pool. A member of our team reviews each one, and we keep the result, not your document.",
  },
  {
    title: "Receive one to three introductions a week",
    body: "Each introduction comes with three plain reasons it was made. There is no feed to scroll, no swiping and no popularity score.",
  },
  {
    title: "Decide privately",
    body: "Chat opens only after you both say yes. A pass is never shown to the other person.",
  },
  {
    title: "Meet somewhere public, then tell us privately how it went",
    body: "We help coordinate a safe public first date and learn from what you tell us afterwards. Nobody is told a one-sided answer.",
  },
];

const EVENING_FACTS: string[] = [
  "Small in-person evenings for singles in Rome, 18 and over.",
  "€20 per person. Drinks are not included; you buy your own at the venue.",
  "The date, time and venue are shown before you buy, and you get an email confirmation when you do.",
  "A ticket is a single purchase. Nothing renews.",
  "We may ask for ID at the door, and the Community Agreement applies all evening.",
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "What does it cost to try Lovera?",
    a: "Verification and every safety tool (block, report, check-in and appeal) are free for everyone. An evening ticket is €20 per person, and drinks are paid at the venue.",
  },
  {
    q: "Is an evening ticket a subscription?",
    a: "No. A ticket is one purchase for one evening, and nothing renews afterwards.",
  },
  {
    q: "What if I can't make an evening?",
    a: "Cancel up to 48 hours before it starts for a full refund. After that the ticket is not refunded, but you can pass it to another adult by telling us their name before the event.",
  },
  {
    q: "What if you cancel or move an evening?",
    a: "You get a full refund. If it was moved, you can keep your ticket for the new date instead if you prefer.",
  },
  {
    q: "Who will I meet?",
    a: "Everyone who receives introductions has passed the same identity and 18+ check. Verification confirms someone is a real adult, not that they are safe or honest, so we ask everyone to meet in public. We do not promise you will meet anyone in particular.",
  },
  {
    q: "Does AI write my messages?",
    a: "No. Drafts and translations are suggestions. Nothing is sent as your words unless you press send yourself.",
  },
  {
    q: "Where does Lovera run?",
    a: "In Rome, Italy, during our invite-only pilot.",
  },
];

export default function HowItWorks() {
  const supportEmail = FACTS.supportEmail?.value ?? null;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <div className="min-h-dvh bg-canvas">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <main className="mx-auto max-w-xl px-4 py-4">
        <Hero
          tone="dark"
          eyebrow="Invite-only pilot · Rome"
          title="How Lovera works"
          lede="Two ways to meet in Rome: a few verified introductions a week, and small in-person evenings for singles. No feed, no swiping."
        >
          <LinkButton href="/welcome">Start your Dating Blueprint</LinkButton>
        </Hero>

        <section aria-labelledby="introductions-heading">
          <h2 id="introductions-heading" className="display mb-4 text-2xl font-bold text-ink">
            Introductions, step by step
          </h2>
          <ol className="space-y-5">
            {INTRO_STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-action-soft text-sm font-bold text-action"
                >
                  {i + 1}
                </span>
                <span>
                  <span className="font-semibold text-ink">{step.title}.</span>{" "}
                  <span className="text-ink-secondary">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <Card className="mt-10" aria-labelledby="evenings-heading">
          <h2 id="evenings-heading" className="display mb-3 text-2xl font-bold text-ink">
            Evenings for singles
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-ink-secondary">
            {EVENING_FACTS.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-secondary">
            The full ticket rules are in our{" "}
            <Link href="/legal/refunds" className="text-action underline">
              Refund and Cancellation Policy
            </Link>
            .
          </p>
        </Card>

        <section className="mt-10" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="display mb-4 text-2xl font-bold text-ink">
            No-surprises questions
          </h2>
          <div className="space-y-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group rounded-[var(--radius-xl)] border border-border bg-surface p-4">
                <summary className="cursor-pointer font-semibold text-ink">{q}</summary>
                <p className="mt-2 text-ink-secondary">{a}</p>
              </details>
            ))}
          </div>
          {supportEmail && (
            <p className="mt-4 text-sm text-ink-secondary">
              Anything else? Email{" "}
              <a href={`mailto:${supportEmail}`} className="text-action underline">
                {supportEmail}
              </a>
              .
            </p>
          )}
        </section>

        <div className="mt-10">
          <LinkButton href="/welcome" fullWidth>
            Start your Dating Blueprint
          </LinkButton>
        </div>

        <nav aria-label="Legal" className="mt-8 mb-6 flex flex-wrap gap-4 text-xs text-ink-tertiary">
          <Link href="/legal/terms" className="underline">Terms</Link>
          <Link href="/legal/refunds" className="underline">Refunds</Link>
          <Link href="/legal/privacy" className="underline">Privacy</Link>
          <Link href="/legal/community" className="underline">Community Agreement</Link>
        </nav>
      </main>
    </div>
  );
}
