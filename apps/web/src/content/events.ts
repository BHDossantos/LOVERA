import type { LoveraEvent } from "@/lib/events";

/**
 * The events listed on /events. Edit this list and redeploy the web app to publish an event.
 *
 * It ships empty: no real event is scheduled in the repository, and a made-up venue or date on a
 * public page would be worse than "Next events announced soon".
 *
 * To add one, copy this shape (every field is required except `ticketUrl`):
 *
 *   {
 *     slug: "short-unique-id",
 *     title: "Name of the evening",
 *     date: "YYYY-MM-DD",            // date in Rome
 *     time: "HH:MM",                 // start time in Rome, 24-hour
 *     location: "Neighbourhood · Venue name",
 *     description: "One or two sentences about the evening.",
 *     capacityNote: "Limited to N guests",
 *     priceEur: 20,
 *     ticketUrl: "https://buy.stripe.com/...", // the event's Stripe Payment Link
 *   },
 *
 * `ticketUrl` must start with https://buy.stripe.com/ or https://checkout.stripe.com/; anything
 * else is ignored and the event shows "Tickets on sale soon". Past events drop off by themselves.
 */
export const EVENTS: readonly LoveraEvent[] = [];

/**
 * Shown only by `next dev`, and only while EVENTS is empty, so the event card can be checked
 * locally. Never rendered by a production build.
 */
export const DEVELOPMENT_SAMPLE_EVENTS: readonly LoveraEvent[] = [
  {
    slug: "sample-evening",
    title: "SAMPLE — not a real event",
    date: "2099-01-01",
    time: "19:30",
    location: "Venue to be announced",
    description: "Placeholder text so the layout can be checked in development. Replace with a real event in src/content/events.ts.",
    capacityNote: "Limited places",
    priceEur: 20,
  },
];
