import { act, cleanup } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { authTokenStore } from "@/lib/auth-token-store";
import { renderWithProviders } from "@/test/render-with-providers";
import { AuthTokenRefreshSync } from "./auth-token-refresh-sync";

const authHelpers = vi.hoisted(() => ({
  router: { refresh: vi.fn() },
  refreshAuthSession: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => authHelpers.router }));
vi.mock("@/lib/http-client", () => ({ refreshAuthSession: authHelpers.refreshAuthSession }));

const tokens = {
  accessToken: "old-access-token",
  refreshToken: "refresh-token",
  expiresAt: "2099-08-21T12:00:00+00:00",
  mustChangePassword: false,
};

beforeEach(() => {
  authHelpers.router.refresh.mockReset();
  authHelpers.refreshAuthSession.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  authTokenStore.clear();
  vi.useRealTimers();
});

describe("server rendering after token refresh", () => {
  it("refreshes the route once after the new token cookie has been persisted", () => {
    authTokenStore.set(tokens);
    renderWithProviders(
      <StrictMode>
        <AuthTokenRefreshSync />
      </StrictMode>,
    );
    authHelpers.router.refresh.mockImplementation(() => {
      expect(document.cookie).toContain("labdock_access_token=new-access-token");
      expect(authTokenStore.getAccessToken()).toBe("new-access-token");
    });

    act(() => {
      authTokenStore.set({ ...tokens, accessToken: "new-access-token" }, { preserveSession: true });
    });

    expect(authHelpers.router.refresh).toHaveBeenCalledExactlyOnceWith();
  });

  it("refreshes server state after login or a session clear, but not on mount", () => {
    renderWithProviders(<AuthTokenRefreshSync />);
    expect(authHelpers.router.refresh).not.toHaveBeenCalled();

    act(() => {
      authTokenStore.set(tokens);
      authTokenStore.clear();
    });
    expect(authHelpers.router.refresh).toHaveBeenCalledTimes(2);
  });

  it("unsubscribes when unmounted", () => {
    const { unmount } = renderWithProviders(<AuthTokenRefreshSync />);
    unmount();
    authTokenStore.set(tokens, { preserveSession: true });
    expect(authHelpers.router.refresh).not.toHaveBeenCalled();
  });

  it("does not refresh the route for malformed token responses", () => {
    renderWithProviders(<AuthTokenRefreshSync />);
    expect(() => authTokenStore.set({ ...tokens, accessToken: "" }, { preserveSession: true })).toThrow();
    expect(authHelpers.router.refresh).not.toHaveBeenCalled();
  });

  it("refreshes the access token before it expires", async () => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00.000Z") });
    authTokenStore.set({ ...tokens, expiresAt: "2026-01-01T00:01:00.000Z" });

    renderWithProviders(<AuthTokenRefreshSync />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(authHelpers.refreshAuthSession).toHaveBeenCalledExactlyOnceWith();
  });
});
