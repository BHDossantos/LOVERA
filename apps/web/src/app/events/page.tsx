import type { Metadata } from "next";
import { EmptyState, Hero, LinkButton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Events · Lovera",
  description: "Check for upcoming Lovera events in Rome.",
};

// This public holding page deliberately has no signup, ticket, or payment integration.
// Replace the empty state only when event details and checkout have been verified.
export default function EventsPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <main className="mx-auto max-w-xl px-4 py-4">
        <Hero tone="dark" eyebrow="Lovera · Rome" title="Events" />
        <EmptyState
          title="No events are scheduled yet"
          body="Check back here for confirmed dates."
          action={<LinkButton href="/welcome">Explore Lovera</LinkButton>}
        />
      </main>
    </div>
  );
}
