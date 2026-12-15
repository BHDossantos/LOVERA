import Link from "next/link";
import { LinkButton } from "@/components/ui";

/** Replaces Next's unstyled default 404, which had no brand and no way back. */
export default function NotFound() {
  return (
    <div className="min-h-dvh bg-canvas">
      <main className="mx-auto flex max-w-xl flex-col items-start px-4 py-16">
        <p className="mb-4 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-action">Page not found</p>
        <h1 className="display text-4xl font-bold text-ink">We couldn't find that page.</h1>
        <p className="mt-4 text-ink-secondary">The link may be old, or the page may have moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/welcome">Go to Lovera</LinkButton>
          <LinkButton href="/how-it-works" variant="secondary">
            How Lovera works
          </LinkButton>
        </div>
        <p className="mt-8 text-sm text-ink-tertiary">
          Looking for our policies? See the{" "}
          <Link href="/legal/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy" className="underline">
            Privacy notice
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
