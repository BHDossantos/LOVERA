import type { Metadata } from "next";

/**
 * /welcome is a client page, so its title and description live here. Before this it shared the
 * site-wide "Lovera" title, so a browser tab, a bookmark and a search result all read the same.
 */
export const metadata: Metadata = {
  title: "Join the Rome pilot | Lovera",
  description:
    "Sign in with a one-time code to start your Dating Blueprint. Verified people only, private decisions, and introductions built around the second date.",
};

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
