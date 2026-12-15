"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { nextOnboardingPath, useAuth } from "@/lib/auth";
import { campaignCodeFromSearch } from "@/lib/acquisition";

/**
 * Sends a visitor on from the bare domain: members to wherever their onboarding stands, everyone
 * else to /welcome, keeping a valid campaign code. It renders nothing itself; the home page around
 * it carries the words that link previews and crawlers read, since they never run this.
 */
export function HomeRedirect() {
  const { me, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    const campaign = campaignCodeFromSearch(window.location.search);
    const welcome = campaign ? `/welcome?campaign=${encodeURIComponent(campaign)}` : "/welcome";
    router.replace(me ? nextOnboardingPath(me) : welcome);
  }, [me, loading, router]);
  return null;
}
