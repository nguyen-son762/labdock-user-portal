import { CanceledError } from "axios";

import { authTokenStore } from "@/lib/auth-token-store";
import { httpClient } from "@/lib/http-client";

import {
  addCartItemSchema,
  cartQuoteInputSchema,
  cartQuoteSchema,
  cartResponseSchema,
  removeCartItemSchema,
  updateCartItemSchema,
  type AddCartItemInput,
  type CartItem,
  type CartQuote,
  type CartQuoteInput,
  type RemoveCartItemInput,
  type UpdateCartItemInput,
} from "../schemas/cart.schema";

// Each write returns a complete cart; keep request and response order consistent.
let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite<T>(write: (assertSession: () => void) => Promise<T>): Promise<T> {
  const sessionVersion = authTokenStore.getSessionVersion();
  const assertSession = () => {
    if (sessionVersion !== authTokenStore.getSessionVersion()) throw new CanceledError("The account session changed.");
  };
  const request = writeQueue.then(() => {
    assertSession();
    return write(assertSession);
  });
  writeQueue = request.then(
    () => undefined,
    () => undefined,
  );
  return request;
}

async function replaceVariant(
  input: UpdateCartItemInput,
  items: CartItem[],
  assertSession: () => void,
): Promise<CartItem[]> {
  const previousTarget = items.find((item) => item.variantId === input.variantId);
  assertSession();
  const response = await httpClient.post<unknown>("/cart/items", {
    variantId: input.variantId,
    quantity: input.quantity,
  });
  const addedItems = cartResponseSchema.parse(response.data).items;
  const replacement = addedItems.find((item) => item.variantId === input.variantId && item.id !== input.itemId);
  if (!replacement) throw new Error("The requested cart option was not added.");

  assertSession();
  try {
    await httpClient.delete(`/cart/items/${encodeURIComponent(input.itemId)}`);
  } catch (error) {
    // Preserve the original line and undo only the quantity added by this operation.
    assertSession();
    try {
      if (previousTarget) {
        await httpClient.patch(`/cart/items/${encodeURIComponent(previousTarget.id)}`, {
          quantity: previousTarget.quantity,
        });
      } else {
        await httpClient.delete(`/cart/items/${encodeURIComponent(replacement.id)}`);
      }
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], "The cart option could not be changed or restored.");
    }
    throw error;
  }
  return addedItems.filter((item) => item.id !== input.itemId);
}

export const cartService = {
  async get(signal?: AbortSignal): Promise<CartItem[]> {
    const response = await httpClient.get<unknown>("/cart", { signal });
    return cartResponseSchema.parse(response.data).items;
  },

  async quote(input: CartQuoteInput, signal?: AbortSignal): Promise<CartQuote> {
    const body = cartQuoteInputSchema.parse(input);
    const response = await httpClient.post<unknown>("/cart/quote", body, { signal });
    return cartQuoteSchema.parse(response.data);
  },

  async add(input: AddCartItemInput): Promise<CartItem[]> {
    const body = addCartItemSchema.parse(input);
    return enqueueWrite(async () => {
      const response = await httpClient.post<unknown>("/cart/items", body);
      return cartResponseSchema.parse(response.data).items;
    });
  },

  async update(input: UpdateCartItemInput): Promise<CartItem[]> {
    const { itemId, ...body } = updateCartItemSchema.parse(input);
    return enqueueWrite(async (assertSession) => {
      const response = await httpClient.patch<unknown>(`/cart/items/${encodeURIComponent(itemId)}`, body);
      const items = cartResponseSchema.parse(response.data).items;
      const original = items.find((item) => item.id === itemId);
      // The current API accepts variantId but only applies quantity changes.
      if (body.variantId && original && original.variantId !== body.variantId) {
        return replaceVariant({ itemId, ...body }, items, assertSession);
      }
      if (body.variantId && !items.some((item) => item.variantId === body.variantId)) {
        throw new Error("The requested cart option was not saved.");
      }
      return items;
    });
  },

  async remove(input: RemoveCartItemInput): Promise<void> {
    const { itemId } = removeCartItemSchema.parse(input);
    return enqueueWrite(async () => {
      await httpClient.delete(`/cart/items/${encodeURIComponent(itemId)}`);
    });
  },
};
