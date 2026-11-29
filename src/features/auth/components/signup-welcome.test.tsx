import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/render-with-providers";

import { SignupWelcome } from "./signup-welcome";

describe("SignupWelcome", () => {
  it("shows the Vietnamese welcome and a localized link to the home page", () => {
    renderWithProviders(<SignupWelcome email="alice@company.com" />, { locale: "vi" });
    expect(screen.getByRole("heading", { name: "Chào mừng đến với LABDOCK" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Tài khoản a•••••e@company.com đã sẵn sàng.");
    expect(screen.getByRole("link", { name: "Khám phá sản phẩm" })).toHaveAttribute("href", "/vi");
  });

  it.each(["a•••••e@company.com", "a*****e@company.com"])(
    "preserves an email already masked by the API: %s",
    (email) => {
      renderWithProviders(<SignupWelcome email={email} />);
      expect(screen.getByRole("status")).toHaveTextContent(email);
    },
  );
});
