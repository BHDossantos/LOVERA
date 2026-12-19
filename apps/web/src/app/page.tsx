import { redirect } from "next/navigation";
import { campaignCodeFromSearch } from "@/lib/acquisition";

// The bare domain used to be a client page that showed a grey skeleton until the browser had
// downloaded the app, asked the API who the visitor was and only then moved on to /welcome. On a
// cold start that was several seconds of grey before anyone saw the sign-up form. Redirect on the
// server instead, so the first HTML a visitor receives is /welcome with the form already in it.
// Signed-in members are still sent on to their onboarding step by /welcome itself.
export const dynamic = "force-dynamic";

type Search = Record<string, string | string[] | undefined>;

function toQuery(params: Search): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const v of Array.isArray(value) ? value : value === undefined ? [] : [value]) qs.append(key, v);
  }
  return qs.toString();
}

export default async function Home({ searchParams }: { searchParams: Promise<Search> }) {
  // Carry only one valid catalog campaign code forward, exactly as the client redirect did:
  // never UTM text, referrers or anything else from the incoming link.
  const campaign = campaignCodeFromSearch(toQuery(await searchParams));
  redirect(campaign ? `/welcome?campaign=${encodeURIComponent(campaign)}` : "/welcome");
}
