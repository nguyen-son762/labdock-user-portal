import { QueryClient } from "@tanstack/react-query";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, AxiosHeaders } from "axios";

import { renderWithProviders } from "@/test/render-with-providers";

import { rfqKeys } from "../api/rfq-query-keys";
import { rfqsService } from "../api/rfqs.service";
import { RfqQuoteActions } from "./rfq-quote-actions";

const mocks = vi.hoisted(() => ({ post: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/http-client", () => ({ httpClient: { post: mocks.post } }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));

const rfq = {
  id: "11111111-1111-1111-1111-111111111111",
  rfqNumber: "RFQ-1004",
  status: "Quoted",
  createdAt: "2026-08-21T10:00:00+00:00",
  lastActionedAt: "2026-08-21T10:00:00+00:00",
  quoteExpiresAt: "2026-08-28T10:00:00+00:00",
  itemCount: 1,
  estimatedValue: 99.5,
  quotedTotal: 99.5,
  currency: "SGD",
};
const detail = {
  ...rfq,
  message: "Example description",
  contact: {
    fullName: "Example Name",
    phone: "+84901234567",
    email: "user@labdock.local",
    companyName: "Lab",
    region: "HCM",
  },
  items: [
    {
      id: rfq.id,
      variantId: rfq.id,
      productName: "Sample product",
      variantName: "Sample variant",
      sku: "SKU-001",
      quantity: 10,
      listedUnitPrice: 99.5,
      estimatedValue: 99.5,
      quoteUnitPrice: 99.5,
      thumbnailUrl: "/media/product.png",
    },
  ],
};

beforeEach(() => vi.clearAllMocks());

it.each(["Pending", "Accepted", "Declined", "Expired", "Submitted"])("hides actions for %s RFQs", (status) => {
  renderWithProviders(<RfqQuoteActions rfq={{ ...rfq, status }} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it.each([
  { action: "accept", label: "Accept", status: "Accepted", message: "accepted" },
  { action: "decline", label: "Decline", status: "Declined", message: "declined" },
])(
  "posts $action, updates detail, refreshes the list and shows success",
  async ({ action, label, status, message }) => {
    const user = userEvent.setup();
    mocks.post.mockResolvedValue({ data: { ...detail, status } });
    const invalidate = vi.spyOn(QueryClient.prototype, "invalidateQueries");
    const setData = vi.spyOn(QueryClient.prototype, "setQueryData");
    renderWithProviders(<RfqQuoteActions rfq={rfq} />);
    await user.click(screen.getByRole("button", { name: label }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalledWith(`RFQ #RFQ-1004 ${message} successfully.`));
    expect(mocks.post).toHaveBeenCalledExactlyOnceWith(`/rfqs/${rfq.id}/${action}`);
    expect(setData).toHaveBeenCalledWith(rfqKeys.detail(rfq.id), expect.objectContaining({ status }));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: rfqKeys.lists });
    expect(mocks.error).not.toHaveBeenCalled();
  },
);

it("blocks duplicate and conflicting actions across desktop/mobile while pending", async () => {
  const user = userEvent.setup();
  let resolveRequest: ((response: { data: typeof detail }) => void) | undefined;
  mocks.post.mockReturnValue(
    new Promise((resolve) => {
      resolveRequest = resolve;
    }),
  );
  renderWithProviders(
    <>
      <RfqQuoteActions rfq={rfq} />
      <RfqQuoteActions rfq={rfq} />
    </>,
  );
  const [accept] = screen.getAllByRole("button", { name: "Accept" });
  const [, mobileDecline] = screen.getAllByRole("button", { name: "Decline" });
  if (!accept || !mobileDecline) throw new Error("Missing actions");
  await user.click(accept);
  for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  await user.click(mobileDecline);
  expect(mocks.post).toHaveBeenCalledTimes(1);
  await act(async () => resolveRequest?.({ data: detail }));
  await waitFor(() => expect(screen.getAllByRole("button", { name: "Accept" })[0]).toBeEnabled());
});

it("shows the API problem detail without retry and enables actions again", async () => {
  const user = userEvent.setup();
  const error = new AxiosError("Request failed");
  error.response = {
    status: 400,
    statusText: "Bad Request",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: {
      type: "https://httpstatuses.com/400",
      title: "validation_error",
      status: 400,
      detail: "One or more validation errors occurred.",
    },
  };
  mocks.post.mockRejectedValue(error);
  renderWithProviders(<RfqQuoteActions rfq={rfq} />);
  await user.click(screen.getByRole("button", { name: "Accept" }));
  await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("One or more validation errors occurred."));
  expect(mocks.post).toHaveBeenCalledTimes(1);
  expect(mocks.success).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Decline" })).toBeEnabled();
});

it("rejects invalid ids before sending a response", async () => {
  await expect(rfqsService.respond("invalid", "accept")).rejects.toThrow();
  expect(mocks.post).not.toHaveBeenCalled();
});

it("does not show a success toast for an invalid response", async () => {
  const user = userEvent.setup();
  mocks.post.mockResolvedValue({ data: { id: rfq.id } });
  renderWithProviders(<RfqQuoteActions rfq={rfq} />);
  await user.click(screen.getByRole("button", { name: "Decline" }));
  await waitFor(() => expect(mocks.error).toHaveBeenCalled());
  expect(mocks.success).not.toHaveBeenCalled();
});
