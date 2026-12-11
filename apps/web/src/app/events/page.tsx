import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, Hero, LinkButton } from "@/components/ui";
import { DEVELOPMENT_SAMPLE_EVENTS, EVENTS } from "@/content/events";
import { eventDateLabel, safeTicketUrl, upcomingEvents, type LoveraEvent } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events · Lovera",
  description: "Small in-person evenings in Rome for singles aged 18 and over. €20 a ticket.",
};

// Past events drop off the list without a redeploy: the page is re-rendered at most hourly.
export const revalidate = 3600;

/**
 * Public events list. Outside the member shell, like the legal pages: someone deciding whether to
 * buy a ticket should not have to create an account first.
 *
 * A ticket is bought on Stripe's hosted page through the event's Payment Link. Nothing about the
 * payment passes through this app.
 */
export default function EventsPage() {
  const source = EVENTS.length === 0 && process.env.NODE_ENV === "development" ? DEVELOPMENT_SAMPLE_EVENTS : EVENTS;
  const events = upcomingEvents(source);
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/welcome" className="display text-xl font-bold tracking-tight text-ink">
            Lovera
          </Link>
          <Link href="/welcome" className="text-sm font-semibold text-action hover:underline">
            Join the list
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-4">
        <Hero
          eyebrow="Lovera events · Rome"
          title="Meet in person."
          lede="Small evenings for singles aged 18 and over, hosted by Lovera. One ticket, one evening, real conversation."
        />
        {events.length === 0 ? (
          <EmptyState
            title="Next events announced soon"
            body="We post new evenings here as soon as the date and venue are confirmed. Join the list in the meantime; it's free."
            action={<LinkButton href="/welcome">Join the list</LinkButton>}
          />
        ) : (
          <ul className="space-y-4" aria-label="Upcoming events">
            {events.map((e) => (
              <EventCard key={e.slug} event={e} />
            ))}
          </ul>
        )}
        <p className="mt-8 text-xs leading-relaxed text-ink-tertiary">
          Tickets are for one person aged 18 or over, and we may ask for ID at the door. Drinks are not included. Payment
          is taken by Stripe on its own secure page. By buying a ticket you accept our{" "}
          <Link href="/legal/terms" className="underline">Terms</Link>, our{" "}
          <Link href="/legal/community" className="underline">Community Agreement</Link> and our{" "}
          <Link href="/legal/refunds" className="underline">Refund policy</Link>.
        </p>
      </main>
    </div>
  );
}

function EventCard({ event }: { event: LoveraEvent }) {
  const ticketUrl = safeTicketUrl(event.ticketUrl);
  return (
    <Card as="li" aria-labelledby={`event-${event.slug}`}>
      <p className="text-sm font-semibold text-action">
        {eventDateLabel(event.date)} · {event.time}
      </p>
      <h2 id={`event-${event.slug}`} className="display mt-1 text-2xl font-bold text-ink">
        {event.title}
      </h2>
      <p className="mt-1 text-sm text-ink-secondary">{event.location}</p>
      <p className="mt-3 text-ink">{event.description}</p>
      <p className="mt-2 text-sm text-ink-secondary">
        {event.capacityNote} · €{event.priceEur} per person
      </p>
      <div className="mt-4">
        {ticketUrl ? (
          <a
            href={ticketUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-pill)] border border-transparent bg-action px-5 py-3 text-base font-semibold text-ink-inverse transition-colors hover:bg-action-strong"
          >
            Buy ticket — €{event.priceEur}
            <span className="sr-only"> (opens Stripe checkout in a new tab)</span>
          </a>
        ) : (
          <p className="inline-flex rounded-[var(--radius-pill)] border border-border px-4 py-2 text-sm font-semibold text-ink-secondary">
            Tickets on sale soon
          </p>
        )}
      </div>
    </Card>
  );
}
