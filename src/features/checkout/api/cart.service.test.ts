import { afterEach, describe, expect, it, vi } from "vitest";

import { authTokenStore } from "@/lib/auth-token-store";

const httpClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }));

vi.mock("@/lib/http-client", () => ({ httpClient }));

import { cartService } from "./cart.service";

const cartResponse = {
  id: "11111111-1111-1111-1111-111111111111",
  items: [
    {
      id: "22222222-2222-2222-2222-222222222222",
      variantId: "33333333-3333-3333-3333-333333333333",
      productId: "44444444-4444-4444-4444-444444444444",
      productName: "Example Product",
      sku: "SKU-001",
      quantity: 10,
      unitPrice: 99.5,
      currency: "SGD",
      lineTotal: 995,
      stockQty: 10,
      productStatus: "Published",
      isDeleted: false,
      variants: [
        {
          id: "33333333-3333-3333-3333-333333333333",
          sku: "SKU-001",
          unitPrice: 99.5,
          currency: "SGD",
          stockQty: 10,
          displayName: "Size: 1 L",
          selections: [
            {
              attributeId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
              attributeCode: "size",
              attributeName: "Size",
              valueId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
              valueCode: "1l",
              value: "1 L",
            },
          ],
        },
      ],
    },
  ],
  subtotal: 995,
  currency: "SGD",
  updatedAt: "2026-08-21T10:00:00+00:00",
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("cartService.get", () => {
  it("loads the authenticated cart with cancellation and preserves backend field names", async () => {
    httpClient.get.mockResolvedValue({ data: cartResponse });
    const controller = new AbortController();

    await expect(cartService.get(controller.signal)).resolves.toEqual(cartResponse.items);
    expect(httpClient.get).toHaveBeenCalledWith("/cart", { signal: controller.signal });
  });

  it("rejects a malformed cart payload", async () => {
    httpClient.get.mockResolvedValue({ data: { ...cartResponse, subtotal: -1 } });

    await expect(cartService.get()).rejects.toThrow();
  });

  it("propagates HTTP failures for React Query error handling", async () => {
    const error = new Error("Unauthorized");
    httpClient.get.mockRejectedValue(error);

    await expect(cartService.get()).rejects.toBe(error);
  });
});

describe("cartService response validation", () => {
  it("preserves the cart items returned after adding or updating an item", async () => {
    httpClient.post.mockResolvedValue({ data: cartResponse });
    httpClient.patch.mockResolvedValue({ data: cartResponse });

    const added = await cartService.add({ variantId: "33333333-3333-3333-3333-333333333333", quantity: 10 });
    const updated = await cartService.update({ itemId: "22222222-2222-2222-2222-222222222222", quantity: 10 });

    expect(added).toEqual(cartResponse.items);
    expect(updated).toEqual(cartResponse.items);
  });

  it("keeps deleted items and handles an unavailable selected variant", async () => {
    httpClient.get.mockResolvedValue({
      data: {
        ...cartResponse,
        items: [{ ...cartResponse.items[0], productStatus: "Archived", isDeleted: true, variants: [] }],
      },
    });

    await expect(cartService.get()).resolves.toEqual([
      expect.objectContaining({ productStatus: "Archived", isDeleted: true, variants: [] }),
    ]);
  });
});

describe("cartService.update variant selection", () => {
  const variantId = "55555555-5555-5555-5555-555555555555";
  const replacement = {
    ...cartResponse.items[0]!,
    id: "66666666-6666-6666-6666-666666666666",
    variantId,
    sku: "SKU-002",
    quantity: 2,
    unitPrice: 50,
    lineTotal: 100,
  };

  it("sends the selected variant and current quantity to the API", async () => {
    httpClient.patch.mockResolvedValue({ data: cartResponse });
    const variantId = "33333333-3333-3333-3333-333333333333";

    await expect(cartService.update({ itemId: "cart-item", variantId, quantity: 2 })).resolves.toEqual(
      cartResponse.items,
    );

    expect(httpClient.patch).toHaveBeenCalledWith("/cart/items/cart-item", { variantId, quantity: 2 });
  });

  it("rejects invalid variant identifiers before sending a request", async () => {
    await expect(cartService.update({ itemId: "cart-item", variantId: "invalid", quantity: 2 })).rejects.toThrow();
    expect(httpClient.patch).not.toHaveBeenCalled();
  });

  it("replaces the line when PATCH succeeds but leaves the old variant unchanged", async () => {
    httpClient.patch.mockResolvedValue({ data: cartResponse });
    httpClient.post.mockResolvedValue({ data: { ...cartResponse, items: [...cartResponse.items, replacement] } });
    httpClient.delete.mockResolvedValue({});

    await expect(cartService.update({ itemId: cartResponse.items[0]!.id, variantId, quantity: 2 })).resolves.toEqual([
      replacement,
    ]);
    expect(httpClient.post).toHaveBeenCalledExactlyOnceWith("/cart/items", { variantId, quantity: 2 });
    expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(`/cart/items/${cartResponse.items[0]!.id}`);
    expect(httpClient.post.mock.invocationCallOrder[0]).toBeLessThan(httpClient.delete.mock.invocationCallOrder[0]!);
  });

  it("keeps the original line when adding the replacement fails", async () => {
    httpClient.patch.mockResolvedValue({ data: cartResponse });
    httpClient.post.mockRejectedValue(new Error("Out of stock"));
    await expect(cartService.update({ itemId: cartResponse.items[0]!.id, variantId, quantity: 2 })).rejects.toThrow(
      "Out of stock",
    );
    expect(httpClient.delete).not.toHaveBeenCalled();
  });

  it("removes the added line again if the original cannot be removed", async () => {
    httpClient.patch.mockResolvedValue({ data: cartResponse });
    httpClient.post.mockResolvedValue({ data: { ...cartResponse, items: [...cartResponse.items, replacement] } });
    httpClient.delete.mockRejectedValueOnce(new Error("Could not remove original")).mockResolvedValueOnce({});
    await expect(cartService.update({ itemId: cartResponse.items[0]!.id, variantId, quantity: 2 })).rejects.toThrow(
      "Could not remove original",
    );
    expect(httpClient.delete.mock.calls).toEqual([
      [`/cart/items/${cartResponse.items[0]!.id}`],
      [`/cart/items/${replacement.id}`],
    ]);
  });

  it("restores the previous quantity of an existing target variant if replacement fails", async () => {
    const existing = { ...replacement, quantity: 3, lineTotal: 150 };
    httpClient.patch.mockResolvedValue({ data: { ...cartResponse, items: [...cartResponse.items, existing] } });
    httpClient.post.mockResolvedValue({
      data: { ...cartResponse, items: [...cartResponse.items, { ...replacement, quantity: 5, lineTotal: 250 }] },
    });
    httpClient.delete.mockRejectedValue(new Error("Could not remove original"));
    await expect(cartService.update({ itemId: cartResponse.items[0]!.id, variantId, quantity: 2 })).rejects.toThrow(
      "Could not remove original",
    );
    expect(httpClient.patch).toHaveBeenLastCalledWith(`/cart/items/${existing.id}`, { quantity: 3 });
  });

  it("does not remove a cart line under a different account if the session changes during replacement", async () => {
    httpClient.patch.mockResolvedValue({ data: cartResponse });
    httpClient.post.mockImplementation(async () => {
      authTokenStore.clear();
      return { data: { ...cartResponse, items: [...cartResponse.items, replacement] } };
    });
    await expect(
      cartService.update({ itemId: cartResponse.items[0]!.id, variantId, quantity: 2 }),
    ).rejects.toMatchObject({ code: "ERR_CANCELED" });
    expect(httpClient.delete).not.toHaveBeenCalled();
  });

  it("propagates update failures without returning a replacement cart", async () => {
    const error = new Error("Variant unavailable");
    httpClient.patch.mockRejectedValue(error);

    await expect(
      cartService.update({ itemId: "cart-item", variantId: "33333333-3333-3333-3333-333333333333", quantity: 2 }),
    ).rejects.toBe(error);
  });
});

describe("cart write ordering", () => {
  it("CART-016 CART-017 serializes full-cart writes and removal", async () => {
    let finishFirst: (() => void) | undefined;
    httpClient.patch.mockImplementationOnce(async () => {
      await new Promise<void>((resolve) => {
        finishFirst = resolve;
      });
      return { data: cartResponse };
    });
    httpClient.delete.mockResolvedValue({});
    const update = cartService.update({ itemId: "cart-item", quantity: 2 });
    const remove = cartService.remove({ itemId: "cart-item" });
    await vi.waitFor(() => expect(httpClient.patch).toHaveBeenCalledOnce());
    expect(httpClient.delete).not.toHaveBeenCalled();
    finishFirst?.();
    await update;
    await remove;
    expect(httpClient.delete).toHaveBeenCalledWith("/cart/items/cart-item");
  });
});
