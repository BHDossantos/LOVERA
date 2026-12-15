import type { Metadata } from "next";
import Link from "next/link";
import { Hero, LinkButton } from "@/components/ui";
import { HomeRedirect } from "./_home-redirect";

export const metadata: Metadata = {
  title: "A matchmaker, not a feed | Lovera",
  description:
    "Lovera is a verified, no-swipe matchmaker for an invite-only pilot in Rome: one to three reciprocal introductions a week, each with three plain reasons it was made.",
};

/**
 * The bare domain. Browsers move straight on (HomeRedirect), exactly as before. This page used to
 * be only a loading skeleton, so a shared joinlovera.com link and any crawler that doesn't run
 * scripts saw the word "Loading" and nothing else. Now the same words as /welcome's hero are in
 * the HTML, with a plain link to carry on.
 */
export default function Home() {
  return (
    <div className="min-h-dvh bg-canvas">
      <HomeRedirect />
      <main className="mx-auto max-w-xl px-4 py-4">
        <Hero
          tone="dark"
          eyebrow="Invite-only pilot · Rome"
          title="A matchmaker, not a feed."
          lede="One to three verified, reciprocal introductions a week — each with three plain reasons it was made."
        >
          <LinkButton href="/welcome">Start your Dating Blueprint</LinkButton>
        </Hero>
        <p className="text-center text-xs text-ink-tertiary">
          <Link href="/legal/terms" className="underline">Terms</Link> ·{" "}
          <Link href="/legal/privacy" className="underline">Privacy</Link> ·{" "}
          <Link href="/legal/community" className="underline">Community</Link> ·{" "}
          <Link href="/legal/refunds" className="underline">Refunds</Link>
        </p>
      </main>
    </div>
  );
}
