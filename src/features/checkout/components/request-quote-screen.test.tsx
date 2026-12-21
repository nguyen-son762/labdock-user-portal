import axios from "axios";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { profileService, type CurrentUser } from "@/features/profile";
import { profileFixture } from "@/features/profile/test/profile-fixture";
import { act } from "@testing-library/react";

import { renderWithProviders } from "@/test/render-with-providers";

import { cartService } from "../api/cart.service";
import { quoteService } from "../api/quote.service";
import type { QuoteSubmission } from "../schemas/quote.schema";
import { checkoutItems } from "../data/checkout-data";
import { RequestQuoteScreen } from "./request-quote-screen";

const navigation = vi.hoisted(() => ({ push: vi.fn() }));
const submission: QuoteSubmission = {
  id: "11111111-1111-1111-1111-111111111111",
  rfqNumber: "RFQ-ABC12345",
  status: "Pending",
  message: null,
  contact: null,
  createdAt: "2026-08-21T10:00:00+00:00",
  lastActionedAt: "2026-08-21T10:00:00+00:00",
  quoteExpiresAt: null,
  estimatedValue: null,
  quotedTotal: null,
  currency: null,
  items: [],
};

vi.mock("@/i18n/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/i18n/navigation")>()),
  useRouter: () => navigation,
}));

describe("RequestQuoteScreen", () => {
  beforeEach(() => {
    navigation.push.mockReset();
    vi.spyOn(profileService, "getCurrent").mockRejectedValue(new Error("Profile unavailable"));
    vi.spyOn(cartService, "get").mockResolvedValue(checkoutItems.map((item) => ({ ...item, quantity: 1 })));
  });

  it("submits selected products once and opens the success screen", async () => {
    const user = userEvent.setup();
    let resolveQuote: ((submission: QuoteSubmission) => void) | undefined;
    const request = new Promise<QuoteSubmission>((resolve) => {
      resolveQuote = resolve;
    });
    const submitSpy = vi.spyOn(quoteService, "submit").mockReturnValue(request);

    renderWithProviders(<RequestQuoteScreen initialItemIds={[checkoutItems[0]!.id]} />);
    const submit = await screen.findByRole("button", { name: "Submit request" });
    expect(screen.getByRole("combobox", { name: "Phone country code" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Phone no." })).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Full name *" }), "QA Tester");
    await user.type(screen.getByRole("textbox", { name: "Email address *" }), "qa@example.test");
    await user.type(screen.getByRole("textbox", { name: "Phone no." }), "88009900");
    await user.type(screen.getByRole("textbox", { name: "Region *" }), "Central");
    await user.type(screen.getByRole("textbox", { name: "Message (optional)" }), "Need delivery before Dec.");
    await user.click(submit);
    await user.click(submit);

    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(submitSpy).toHaveBeenCalledWith(
      {
        contact: expect.objectContaining({ region: "Central", message: "Need delivery before Dec." }),
        itemIds: [checkoutItems[0]!.id],
      },
      expect.anything(),
    );
    expect(submit).toBeDisabled();

    resolveQuote?.(submission);
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/request-quote/success?reference=RFQ-ABC12345"));
  });
  it("keeps manual contact entry available when the profile cannot load", async () => {
    renderWithProviders(<RequestQuoteScreen />);
    expect(await screen.findByRole("textbox", { name: "Full name *" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Email address *" })).toHaveValue("");
  });

  it("shows the API problem detail and stays on the form when an RFQ is not allowed", async () => {
    const user = userEvent.setup();
    const detail = "Product Heidolph Spider Flask with 5 Flasks does not accept quote requests.";
    vi.spyOn(quoteService, "submit").mockRejectedValue(
      new axios.AxiosError("Bad request", "ERR_BAD_REQUEST", undefined, undefined, {
        data: { title: "rfq_not_allowed", message: "Bad request", detail, status: 400 },
        status: 400,
        statusText: "Bad Request",
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
      }),
    );
    renderWithProviders(<RequestQuoteScreen />, { locale: "vi" });

    await screen.findByRole("button", { name: "Gửi yêu cầu" });
    await user.type(screen.getByRole("textbox", { name: "Họ và tên *" }), "Nguyễn Văn An");
    await user.type(screen.getByRole("textbox", { name: "Địa chỉ email *" }), "an@example.vn");
    await user.type(screen.getByRole("textbox", { name: "Số điện thoại" }), "901234567");
    await user.type(screen.getByRole("textbox", { name: "Khu vực *" }), "HCM");
    await user.click(screen.getByRole("button", { name: "Gửi yêu cầu" }));

    expect(await screen.findByText(detail)).toBeInTheDocument();
    expect(navigation.push).not.toHaveBeenCalled();
  });
  it("autofills the contact form with the current profile and splits the phone country code", async () => {
    vi.spyOn(profileService, "getCurrent").mockResolvedValue({
      ...profileFixture,
      phone: "+84 901234567",
      region: "HCM",
    });
    renderWithProviders(<RequestQuoteScreen />);
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Full name *" })).toHaveValue(profileFixture.fullName),
    );
    expect(screen.getByRole("textbox", { name: "Email address *" })).toHaveValue(profileFixture.email);
    expect(screen.getByRole("textbox", { name: "Company name" })).toHaveValue(profileFixture.companyName);
    expect(screen.getByRole("textbox", { name: "Region *" })).toHaveValue("HCM");
    expect(screen.getByRole("textbox", { name: "Phone no." })).toHaveValue("901234567");
    expect(screen.getByRole("combobox", { name: "Phone country code" })).toHaveTextContent("+84");
  });

  it("preserves edited fields when the profile arrives late and fills the remaining fields", async () => {
    let resolveProfile: ((value: CurrentUser) => void) | undefined;
    vi.spyOn(profileService, "getCurrent").mockReturnValue(
      new Promise((resolve) => {
        resolveProfile = resolve;
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<RequestQuoteScreen />);
    await user.type(await screen.findByRole("textbox", { name: "Full name *" }), "Different contact");
    await user.type(screen.getByRole("textbox", { name: "Phone no." }), "12345678");
    await act(async () => resolveProfile?.({ ...profileFixture, phone: "+84 901234567" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Email address *" })).toHaveValue(profileFixture.email),
    );
    expect(screen.getByRole("textbox", { name: "Full name *" })).toHaveValue("Different contact");
    expect(screen.getByRole("textbox", { name: "Phone no." })).toHaveValue("12345678");
    expect(screen.getByRole("combobox", { name: "Phone country code" })).toHaveTextContent("+65");
    expect(screen.getByRole("textbox", { name: "Email address *" })).toHaveValue(profileFixture.email);
  });
});
