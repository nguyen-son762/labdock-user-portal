import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/render-with-providers";

import { cartService } from "../api/cart.service";
import { checkoutItems } from "../data/checkout-data";
import { CartHeaderPopover } from "./cart-header-popover";

describe("CartHeaderPopover", () => {
  it("removes products through the shared cart service", async () => {
    vi.spyOn(cartService, "get").mockResolvedValueOnce(checkoutItems).mockResolvedValue(checkoutItems.slice(1));
    const removeSpy = vi.spyOn(cartService, "remove").mockResolvedValue();
    const user = userEvent.setup();
    renderWithProviders(<CartHeaderPopover />);

    await user.click(await screen.findByRole("button", { name: "Cart with 2 products" }));
    await user.click(screen.getByRole("button", { name: `Remove ${checkoutItems[0]?.productName}` }));

    expect(removeSpy).toHaveBeenCalledWith({ itemId: checkoutItems[0]?.id }, expect.anything());
    expect(await screen.findByRole("button", { name: "Cart with 1 products" })).toBeInTheDocument();
  });

  it("shows only the cart shortcut from the compact mobile trigger and closes after navigating", async () => {
    vi.spyOn(cartService, "get").mockResolvedValue(checkoutItems);
    const user = userEvent.setup();
    renderWithProviders(<CartHeaderPopover variant="compact" />);

    await user.click(await screen.findByRole("button", { name: "Cart, 2 items" }));
    expect(screen.getByRole("link", { name: "View cart" })).toHaveAttribute("href", "/cart");
    expect(screen.queryByRole("link", { name: "View orders" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "View cart" }));
    await waitFor(() => expect(screen.queryByRole("link", { name: "View cart" })).not.toBeInTheDocument());
  });
});

it("uses the API thumbnail instead of the legacy placeholder image in the header cart", async () => {
  const thumbnailUrl = "https://uat-api-labdock.365studio.vn/media/public/products/example.jpg";
  vi.spyOn(cartService, "get").mockResolvedValue(checkoutItems.map((item) => ({ ...item, thumbnailUrl })));
  const user = userEvent.setup();
  renderWithProviders(<CartHeaderPopover />);
  await user.click(await screen.findByRole("button", { name: "Cart with 2 products" }));
  // The popover is portalled, so inspect its rendered product images in the document.
  const images = [...document.querySelectorAll("img")].filter((image) =>
    decodeURIComponent(image.src).includes(thumbnailUrl),
  );
  expect(images).toHaveLength(2);
});
