import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventDateLabel, romeToday, safeTicketUrl, upcomingEvents } from '../src/lib/events.ts';

test('only https Stripe checkout links become ticket buttons', () => {
  assert.equal(safeTicketUrl('https://buy.stripe.com/test_abc123'), 'https://buy.stripe.com/test_abc123');
  assert.equal(safeTicketUrl('https://checkout.stripe.com/c/pay/cs_live_x'), 'https://checkout.stripe.com/c/pay/cs_live_x');
  assert.equal(safeTicketUrl('  https://buy.stripe.com/abc  '), 'https://buy.stripe.com/abc');
  for (const bad of [
    undefined, null, '', 'https://buy.stripe.com/', 'https://buy.stripe.com',
    'http://buy.stripe.com/abc', 'https://buy.stripe.com.evil.example/abc', 'https://evil.example/https://buy.stripe.com/abc',
    'https://user:pw@buy.stripe.com/abc', 'https://buy.stripe.com:8443/abc', 'javascript:alert(1)', 'https://stripe.com/abc',
  ]) assert.equal(safeTicketUrl(bad), null, String(bad));
});

const ev = (over) => ({ slug: 's', title: 'T', date: '2027-01-15', time: '20:00', location: 'Monti', description: 'D', capacityNote: 'Limited', priceEur: 20, ...over });

test('upcoming events are today-or-later in Rome, complete, and soonest first', () => {
  // 23:30 UTC on 14 Jan is already 15 Jan in Rome.
  const now = new Date('2027-01-14T23:30:00Z');
  assert.equal(romeToday(now), '2027-01-15');
  const list = [
    ev({ slug: 'past', date: '2027-01-14' }),
    ev({ slug: 'late', date: '2027-02-01' }),
    ev({ slug: 'today-late', time: '21:00' }),
    ev({ slug: 'today-early', time: '19:00' }),
    ev({ slug: 'bad-date', date: '2027-1-20' }),
    ev({ slug: 'bad-time', date: '2027-01-20', time: '8pm' }),
    ev({ slug: 'no-title', date: '2027-01-20', title: ' ' }),
  ];
  assert.deepEqual(upcomingEvents(list, now).map((e) => e.slug), ['today-early', 'today-late', 'late']);
  assert.deepEqual(upcomingEvents([], now), []);
});

test('event dates are labelled as calendar dates', () => {
  // ICU versions differ on the comma after the weekday; the day must not shift either way.
  assert.match(eventDateLabel('2027-01-15'), /^Friday,? 15 January 2027$/);
});
