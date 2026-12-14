/**
 * Build-time switches for the web app.
 *
 * `NEXT_PUBLIC_` values are inlined when the app is built, so changing one needs a rebuild and
 * redeploy, not just a restart.
 */

/**
 * Whether the web app offers the paid memberships (Matchmaker Pro, Concierge).
 *
 * Off by default: Lovera is sold on the web as €20 tickets to in-person evenings (see /events),
 * and card payments for memberships are not wired up. Turning this off hides every upgrade entry
 * point and the plan prices on the Terms and Refund pages; it deletes nothing, so setting
 * `NEXT_PUBLIC_MEMBERSHIPS_ENABLED=true` and rebuilding brings all of it back. It does not touch
 * the API catalog or the mobile app.
 */
export const MEMBERSHIPS_ENABLED = process.env.NEXT_PUBLIC_MEMBERSHIPS_ENABLED === "true";
