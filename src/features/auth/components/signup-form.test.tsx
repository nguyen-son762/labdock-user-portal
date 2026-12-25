import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { profileService } from "@/features/profile";
import { httpClient } from "@/lib/http-client";
import { renderWithProviders } from "@/test/render-with-providers";

import { authService } from "../api/auth.service";
import { useAuthSessionQuery } from "../api/use-auth-session-query";
import { SignupForm } from "./signup-form";

const challenge = {
  challengeId: "11111111-1111-1111-1111-111111111111",
  expiresAt: "2099-08-21T10:00:00+00:00",
};
const tokens = {
  accessToken: "test-access",
  refreshToken: "test-refresh",
  expiresAt: "2099-01-01T00:00:00Z",
  mustChangePassword: false,
};

function SessionProbe() {
  const session = useAuthSessionQuery();
  return (
    <span role="note" aria-label="Session state">
      {session.data?.authenticated ? "Signed in" : "Signed out"}
    </span>
  );
}

async function reachPasswordStep() {
  const user = userEvent.setup();
  renderWithProviders(
    <>
      <SignupForm />
      <SessionProbe />
    </>,
  );
  await user.type(screen.getByLabelText("Company name *"), "Example Name");
  await user.type(screen.getByLabelText("Full name *"), "Example Name");
  await user.type(screen.getByLabelText("Email address *"), "user@labdock.local");
  await user.click(screen.getByRole("combobox", { name: "Calling code" }));
  await user.type(screen.getByRole("combobox", { name: "Search country or code" }), "+84");
  await user.click(screen.getByRole("option", { name: "Vietnam +84" }));
  await user.type(screen.getByLabelText("Phone number"), "0901234567");
  await user.click(screen.getByRole("combobox", { name: "Country *" }));
  await user.click(screen.getByRole("option", { name: "Vietnam" }));
  await user.type(screen.getByLabelText("Postal Code *"), "700000");
  await user.type(screen.getByLabelText("Address *"), "1 Nguyen Hue");
  await user.click(screen.getByRole("button", { name: "Send OTP" }));
  await screen.findByRole("heading", { name: "Verify your email" });
  const otpInputs = screen.getAllByRole("textbox", { name: /Secure code digit/ });
  for (const [index, digit] of [..."123456"].entries()) {
    const input = otpInputs[index];
    if (input) await user.type(input, digit);
  }
  await user.click(screen.getByRole("button", { name: "Verify" }));
  await screen.findByRole("heading", { name: "Set your password" });
  await user.type(screen.getByLabelText("Password *"), "Passw0rd!");
  await user.type(screen.getByLabelText("Confirm password *"), "Passw0rd!");
  return user;
}

beforeEach(() => {
  authService.resetSession();
  vi.spyOn(authService, "signup").mockResolvedValue(challenge);
  vi.spyOn(authService, "verifySignup").mockResolvedValue(undefined);
  vi.spyOn(authService, "completeSignup").mockResolvedValue({
    userId: "22222222-2222-2222-2222-222222222222",
    email: "u•••••r@labdock.local",
  });
  vi.spyOn(httpClient, "post").mockResolvedValue({ data: tokens });
  vi.spyOn(profileService, "getCurrent").mockRejectedValue(new Error("Profile unavailable"));
});

afterEach(() => authService.resetSession());

describe("SignupForm", () => {
  it("completes signup, logs in with the original email and establishes the session before showing welcome", async () => {
    const user = await reachPasswordStep();
    expect(authService.signup).toHaveBeenCalledWith(
      {
        company: "Example Name",
        fullName: "Example Name",
        email: "user@labdock.local",
        phoneCode: "+84",
        phone: "0901234567",
        country: "VN",
        postalCode: "700000",
        address: "1 Nguyen Hue",
      },
      expect.anything(),
    );
    expect(authService.verifySignup).toHaveBeenCalledWith(
      { challengeId: challenge.challengeId, code: "123456" },
      expect.anything(),
    );
    expect(httpClient.post).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Create account" }));
    const welcome = await screen.findByRole("heading", { name: "Welcome to LABDOCK" });
    expect(welcome).toHaveFocus();
    expect(authService.completeSignup).toHaveBeenCalledExactlyOnceWith(
      { challengeId: challenge.challengeId, password: "Passw0rd!", confirmPassword: "Passw0rd!" },
      expect.anything(),
    );
    expect(httpClient.post).toHaveBeenCalledExactlyOnceWith("/auth/login", {
      email: "user@labdock.local",
      password: "Passw0rd!",
    });
    expect(await authService.getSession()).toMatchObject({ authenticated: true });
    expect(screen.getByRole("note", { name: "Session state" })).toHaveTextContent("Signed in");
    expect(profileService.getCurrent).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("u•••••r@labdock.local");
    expect(screen.getByRole("status")).not.toHaveTextContent("user@labdock.local");
    expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute("href", "/products");
    expect(screen.queryByRole("list", { name: "Sign up progress" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Set your password" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Back to log in" })).not.toBeInTheDocument();
  }, 10_000);

  it("waits for login to finish before showing welcome", async () => {
    let finishLogin: (() => void) | undefined;
    vi.spyOn(httpClient, "post").mockImplementation(async () => {
      await new Promise<void>((resolve) => {
        finishLogin = resolve;
      });
      return { data: tokens };
    });
    const user = await reachPasswordStep();
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Signing in to your new account…")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Welcome to LABDOCK" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create account" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try signing in again" })).not.toBeInTheDocument();
    finishLogin?.();
    expect(await screen.findByRole("heading", { name: "Welcome to LABDOCK" })).toBeInTheDocument();
  }, 10_000);

  it("allows retrying login without completing signup again after login fails", async () => {
    const post = vi
      .spyOn(httpClient, "post")
      .mockRejectedValueOnce(new Error("Login unavailable"))
      .mockResolvedValue({ data: tokens });
    const user = await reachPasswordStep();
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your account was created, but we could not sign you in.",
    );
    expect(screen.queryByRole("heading", { name: "Welcome to LABDOCK" })).not.toBeInTheDocument();
    expect(await authService.getSession()).toEqual({ authenticated: false });
    await user.click(screen.getByRole("button", { name: "Try signing in again" }));
    await screen.findByRole("heading", { name: "Welcome to LABDOCK" });
    expect(authService.completeSignup).toHaveBeenCalledOnce();
    expect(post).toHaveBeenCalledTimes(2);
    expect(post).toHaveBeenLastCalledWith("/auth/login", { email: "user@labdock.local", password: "Passw0rd!" });
  }, 10_000);

  it("does not log in if creating the password fails", async () => {
    vi.spyOn(authService, "completeSignup").mockRejectedValue(new Error("Cannot create account"));
    const user = await reachPasswordStep();
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Cannot create account"));
    expect(httpClient.post).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: "Welcome to LABDOCK" })).not.toBeInTheDocument();
  }, 10_000);
});
