/**
 * In-person events and their tickets.
 *
 * There is no events module in the API yet: events are listed from `src/content/events.ts` and a
 * ticket is bought through a Stripe Payment Link the operator creates in the Stripe dashboard. This
 * file holds the pure rules (which events are upcoming, which ticket links may be shown) so they
 * can be unit-tested without a browser. No imports, so `node --experimental-strip-types` can load
 * it directly.
 */

export type LoveraEvent = {
  /** Stable, URL-safe id, e.g. "trastevere-aperitivo-2027-01". */
  slug: string;
  title: string;
  /** Calendar date in Rome, as YYYY-MM-DD. */
  date: string;
  /** Start time in Rome, 24-hour HH:MM. */
  time: string;
  /** Neighbourhood, and the venue name once it is confirmed. */
  location: string;
  /** One or two sentences: what the evening is like. */
  description: string;
  /** e.g. "Limited to 30 guests". */
  capacityNote: string;
  /** Ticket price in whole euro. */
  priceEur: number;
  /**
   * The Stripe Payment Link for this event, e.g. https://buy.stripe.com/... Leave it empty until
   * the link exists: the page then shows "Tickets on sale soon" instead of a button.
   */
  ticketUrl?: string;
};

/** The only hosts a ticket button may send someone to. */
const TICKET_HOSTS = ["buy.stripe.com", "checkout.stripe.com"];

/**
 * The ticket link to render, or null when there is none we are willing to show.
 *
 * Only an https link on Stripe's own checkout hosts passes, with no user name, password or port,
 * so a typo or a pasted look-alike in the config turns into "Tickets on sale soon" rather than a
 * payment button pointing somewhere else.
 */
export function safeTicketUrl(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!TICKET_HOSTS.some((h) => value.startsWith(`https://${h}/`))) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !TICKET_HOSTS.includes(url.hostname)) return null;
  if (url.username || url.password || url.port) return null;
  if (url.pathname.length <= 1) return null;
  return url.toString();
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** True when the entry is complete enough to show: a real date, a real time, and the text fields. */
export function isListable(event: LoveraEvent): boolean {
  if (!DATE_RE.test(event.date) || Number.isNaN(Date.parse(`${event.date}T00:00:00Z`))) return false;
  if (!TIME_RE.test(event.time)) return false;
  return [event.slug, event.title, event.location, event.description].every((s) => typeof s === "string" && s.trim().length > 0);
}

/** Today's date in Rome as YYYY-MM-DD, the same shape as `LoveraEvent.date`. */
export function romeToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Events from today (in Rome) onwards, soonest first. An event stays listed for its whole day. */
export function upcomingEvents(events: readonly LoveraEvent[], now: Date = new Date()): LoveraEvent[] {
  const today = romeToday(now);
  return events
    .filter((e) => isListable(e) && e.date >= today)
    .sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)));
}

/** "Friday, 15 January 2027". The date is a calendar date, so it is formatted without shifting time zones. */
export function eventDateLabel(date: string): string {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}
