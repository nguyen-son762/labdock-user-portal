import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

import { currentUserQueryOptions, profileService } from "@/features/profile";

import { authSessionQueryKeys } from "./auth-session-query-keys";
import { authService } from "./auth.service";
import { useLoginMutation } from "./use-login-mutation";

it("replaces the session and discards the previous account's private cache after login", async () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const session = { authenticated: true, expiresAt: "2099-01-01T00:00:00Z", mustChangePassword: false };
  vi.spyOn(authService, "login").mockResolvedValue(session);
  vi.spyOn(profileService, "getCurrent").mockRejectedValue(new Error("Profile unavailable"));
  queryClient.setQueryData(authSessionQueryKeys.current(), { authenticated: false });
  queryClient.setQueryData(["cart", "detail"], [{ id: "previous-user-item" }]);
  queryClient.setQueryData(currentUserQueryOptions().queryKey, {
    fullName: "Previous user",
    email: "previous@example.test",
    phone: "",
    avatarUrl: "/auth/company-logo.png",
    companyName: "",
    companyPhone: "",
    businessRegistrationNumber: "",
    deliveryAddress: "",
    postalCode: "",
    country: "",
    billingSameAsDelivery: true,
    billingAddress: { address: "", postalCode: "", country: "" },
    role: "unknown",
    joinedAt: "2026-01-01T00:00:00Z",
    lastActiveAt: null,
    passwordChangedAt: null,
  });
  const { result } = renderHook(() => useLoginMutation(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  await act(async () => {
    await result.current.mutateAsync({ email: "user@labdock.local", password: "Passw0rd!" });
  });

  expect(queryClient.getQueryData(authSessionQueryKeys.current())).toEqual(session);
  expect(queryClient.getQueryData(["cart", "detail"])).toBeUndefined();
  expect(queryClient.getQueryData(currentUserQueryOptions().queryKey)).toBeUndefined();
  queryClient.clear();
});
