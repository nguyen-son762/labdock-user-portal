import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/render-with-providers";

import { AboutScreen } from "./about-screen";

describe("AboutScreen", () => {
  it("renders the About content and product call to action without the partner section", () => {
    renderWithProviders(<AboutScreen />);

    expect(screen.getByRole("heading", { level: 1, name: "About Labdock" })).toBeInTheDocument();
    expect(screen.getByText(/Labdock was developed by i-DNA Biotechnology/)).toBeInTheDocument();
    expect(screen.getByText(/request a quotation for multiple products/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Why choose Labdock?" })).toBeInTheDocument();
    expect(screen.getByText("Simplified Procurement Process")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Trusted by leading research institutions" })).not.toBeInTheDocument();
    expect(screen.queryByText("MediCore")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Products" })).toHaveAttribute("href", "/products");
  });

  it("renders the revised introduction and call to action in Vietnamese", () => {
    renderWithProviders(<AboutScreen />, { locale: "vi" });

    expect(screen.getByText(/Labdock được phát triển bởi i-DNA Biotechnology/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tìm sản phẩm phù hợp cho nghiên cứu của bạn" })).toBeInTheDocument();
  });
});
