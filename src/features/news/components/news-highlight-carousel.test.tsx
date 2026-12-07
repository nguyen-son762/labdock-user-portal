import { act, fireEvent, screen } from "@testing-library/react";
import { useEffect, type ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/render-with-providers";

const control = vi.hoisted(() => ({
  swiper: { slidePrev: vi.fn(), slideNext: vi.fn(), slideTo: vi.fn() },
  autoplay: undefined as unknown,
  onSlideChange: undefined as ((instance: { realIndex: number }) => void) | undefined,
}));
vi.mock("@/components/ui/use-carousel-autoplay", () => ({ useCarouselAutoplay: vi.fn() }));
vi.mock("swiper/react", () => ({
  Swiper: ({
    children,
    onSwiper,
    onSlideChange,
    autoplay,
  }: {
    children: ReactNode;
    onSwiper: (swiper: typeof control.swiper) => void;
    onSlideChange: typeof control.onSlideChange;
    autoplay: unknown;
  }) => {
    control.autoplay = autoplay;
    control.onSlideChange = onSlideChange;
    useEffect(() => onSwiper(control.swiper), [onSwiper]);
    return <div>{children}</div>;
  },
  SwiperSlide: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { NewsHighlightCarousel } from "./news-highlight-carousel";

beforeEach(() => vi.clearAllMocks());

it("keeps autoplay after interaction and supports previous, next and dot navigation", () => {
  renderWithProviders(
    <NewsHighlightCarousel>
      <p key="one">First</p>
      <p key="two">Second</p>
    </NewsHighlightCarousel>,
  );
  expect(control.autoplay).toEqual({ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: false });
  fireEvent.click(screen.getByRole("button", { name: "Previous Top highlight" }));
  fireEvent.click(screen.getByRole("button", { name: "Next Top highlight" }));
  fireEvent.click(screen.getByRole("button", { name: "Go to highlight 2" }));
  expect(control.swiper.slidePrev).toHaveBeenCalledOnce();
  expect(control.swiper.slideNext).toHaveBeenCalledOnce();
  expect(control.swiper.slideTo).toHaveBeenCalledWith(1);
  act(() => control.onSlideChange?.({ realIndex: 1 }));
  expect(screen.getByRole("button", { name: "Go to highlight 2" })).toHaveAttribute("aria-current", "true");
});

it("hides unnecessary navigation for a single highlight", () => {
  renderWithProviders(
    <NewsHighlightCarousel>
      <p>Only highlight</p>
    </NewsHighlightCarousel>,
  );
  expect(screen.getByText("Only highlight")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
