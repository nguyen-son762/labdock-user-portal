import { screen, within } from "@testing-library/react";

import { renderWithProviders } from "@/test/render-with-providers";

import { SiteFooter } from "./site-footer";

it("translates the footer payment labels into Vietnamese", () => {
  renderWithProviders(<SiteFooter />, { locale: "vi" });

  const methods = within(screen.getByLabelText("Phương thức thanh toán được chấp nhận"));
  expect(methods.getByRole("img", { name: "Thẻ Visa" })).toBeInTheDocument();
  expect(methods.getByRole("img", { name: "Thanh toán qua PayNow" })).toBeInTheDocument();
  expect(methods.getByRole("img", { name: "Thẻ Mastercard" })).toBeInTheDocument();
});

it.each([
  { locale: "en" as const, label: "Product Categories", prefix: "" },
  { locale: "vi" as const, label: "Danh mục sản phẩm", prefix: "/vi" },
])("uses only level-one API categories and localized links in $locale", ({ locale, label, prefix }) => {
  const child = {
    id: "child",
    name: "Child category",
    slug: "child",
    level: 2,
    sortOrder: 0,
    description: null,
    media: [],
    children: [],
  };
  renderWithProviders(
    <SiteFooter
      categories={[
        { ...child, id: "root-a", name: "Root A", slug: "root-a", level: 1, children: [child] },
        { ...child, id: "root-b", name: "Root B", slug: "root-b", level: 1 },
        child,
      ]}
    />,
    { locale },
  );
  const categories = within(screen.getByRole("navigation", { name: label }));
  expect(categories.getAllByRole("link").map((link) => link.textContent)).toEqual(["Root A", "Root B"]);
  expect(categories.getByRole("link", { name: "Root A" })).toHaveAttribute(
    "href",
    `${prefix}/products/category/root-a`,
  );
  expect(categories.queryByText("Child category")).not.toBeInTheDocument();
});

it("does not fall back to hardcoded categories when the category API is empty", () => {
  renderWithProviders(<SiteFooter categories={[]} />);
  expect(
    within(screen.getByRole("navigation", { name: "Product Categories" })).queryByRole("link"),
  ).not.toBeInTheDocument();
});
