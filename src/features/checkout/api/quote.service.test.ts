import { beforeEach, describe, expect, it, vi } from "vitest";

const httpClient = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/http-client", () => ({ httpClient }));

import { quoteService } from "./quote.service";

const input = {
  itemIds: ["11111111-1111-1111-1111-111111111111"],
  contact: {
    fullName: "Jane Buyer",
    phoneCountry: "65",
    phone: "9123 4567",
    email: "jane@lab.sg",
    companyName: "Lab Pte Ltd",
    region: "Central",
    message: "Need delivery before Dec.",
  },
};

const response = {
  id: "11111111-1111-1111-1111-111111111111",
  rfqNumber: "RFQ-ABC12345",
  status: "Pending",
  message: "Need delivery before Dec.",
  contact: {
    fullName: "Jane Buyer",
    phone: "+6591234567",
    email: "jane@lab.sg",
    companyName: "Lab Pte Ltd",
    region: "Central",
  },
  createdAt: "2026-08-21T10:00:00+00:00",
  lastActionedAt: "2026-08-21T10:00:00+00:00",
  quoteExpiresAt: null,
  estimatedValue: 99.5,
  quotedTotal: null,
  currency: "SGD",
  items: [
    {
      id: "22222222-2222-2222-2222-222222222222",
      variantId: "33333333-3333-3333-3333-333333333333",
      productName: "Reagent",
      variantName: "50ml",
      sku: "SKU-001",
      quantity: 2,
      listedUnitPrice: 49.75,
      estimatedValue: 99.5,
      quoteUnitPrice: null,
    },
  ],
};

beforeEach(() => httpClient.post.mockReset());

describe("quoteService.submit", () => {
  it("posts selected cart items and contact details to the RFQ API", async () => {
    httpClient.post.mockResolvedValue({ data: response });

    await expect(quoteService.submit(input)).resolves.toEqual(response);
    expect(httpClient.post).toHaveBeenCalledExactlyOnceWith("/rfqs/from-cart", {
      cartItemIds: input.itemIds,
      message: "Need delivery before Dec.",
      fullName: "Jane Buyer",
      phone: "+6591234567",
      email: "jane@lab.sg",
      companyName: "Lab Pte Ltd",
      region: "Central",
    });
  });

  it("normalizes a Vietnamese national number and optional fields", async () => {
    httpClient.post.mockResolvedValue({ data: response });

    await quoteService.submit({
      ...input,
      contact: { ...input.contact, phoneCountry: "84", phone: "0901-234-567", companyName: "", message: "" },
    });

    expect(httpClient.post).toHaveBeenCalledWith(
      "/rfqs/from-cart",
      expect.objectContaining({ phone: "+84901234567", companyName: "", message: "" }),
    );
  });

  it("rejects malformed RFQ responses", async () => {
    httpClient.post.mockResolvedValue({ data: { ...response, rfqNumber: null } });

    await expect(quoteService.submit(input)).rejects.toThrow();
  });
});
