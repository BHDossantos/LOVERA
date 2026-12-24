import { renderScreen, apiFailure } from "./render";

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockRefresh = jest.fn();
jest.mock("@/api/client", () => ({
  get: (p: string) => mockGet(p),
  post: (p: string, b: unknown) => mockPost(p, b),
  ApiError: class extends Error {},
}));
jest.mock("@/lib/auth", () => ({
  useRequireMember: () => ({ me: { id: "mem_me" } }),
  useAuth: () => ({ refresh: mockRefresh }),
  nextOnboardingPath: () => "/onboarding/profile",
}));
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn() }));

import Verification from "../app/onboarding/verification";

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());

test("manual verification tells the member what is collected before sending and refreshes the queue status", async () => {
  let state = "not_started";
  mockGet.mockImplementation(async () => ({ status: state, mode: "manual_review" }));
  mockPost.mockImplementation(async () => {
    state = "review_required";
    return {
      session: null, mode: "manual_review", status: state,
      collects: ["Nothing yet — a member of our team will contact you to arrange the check"],
      we_keep: ["A verified / not verified result", "Over-18 result", "Who reviewed it and when", "Verification date and expiry"],
    };
  });
  const screen = await renderScreen(<Verification />);
  expect(screen.hasText("Who reviewed it and when")).toBe(true);
  expect(screen.hasText("Nothing yet")).toBe(true);
  expect(screen.hasText("A vendor reference token")).toBe(false);
  expect(screen.hasText("Short liveness selfie")).toBe(false);
  await screen.press("Ask our team to verify you");
  await screen.settle();
  expect(mockPost).toHaveBeenCalledTimes(1);
  expect(mockPost).toHaveBeenCalledWith("/verification/sessions", undefined);
  expect(mockGet).toHaveBeenCalledTimes(2);
  expect(screen.hasText("Your request is queued")).toBe(true);
  expect(screen.hasText("Ask our team to verify you")).toBe(false);
  await screen.press("Check review status");
  await screen.settle();
  expect(mockGet).toHaveBeenCalledTimes(3);
  expect(mockPost).toHaveBeenCalledTimes(1);
});

test("a failed mode lookup does not show a vendor flow or enable a verification request", async () => {
  mockGet.mockRejectedValue(apiFailure("Could not load verification status"));
  const screen = await renderScreen(<Verification />);
  expect(screen.hasText("Could not load verification status")).toBe(true);
  expect(screen.hasText("Begin identity and liveness verification")).toBe(false);
  expect(screen.hasText("Ask our team to verify you")).toBe(false);
  expect(screen.hasText("Government ID")).toBe(false);
  expect(mockPost).not.toHaveBeenCalled();
});

test("hosted mode still describes the vendor process", async () => {
  mockGet.mockResolvedValue({ status: "not_started", mode: "sandbox" });
  const screen = await renderScreen(<Verification />);
  expect(screen.hasText("What the vendor checks")).toBe(true);
  expect(screen.hasText("Begin identity and liveness verification")).toBe(true);
  expect(screen.hasText("Who reviewed it and when")).toBe(false);
});
