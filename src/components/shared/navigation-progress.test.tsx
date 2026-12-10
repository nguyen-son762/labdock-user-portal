import Link from "next/link";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { startNavigationProgress } from "@/lib/navigation-progress";

import { NavigationProgress } from "./navigation-progress";

const navigation = vi.hoisted(() => ({ pathname: "/", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

beforeEach(() => {
  vi.useFakeTimers();
  navigation.pathname = "/";
  navigation.search = "";
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderNavigation() {
  return render(
    <>
      <NavigationProgress />
      <Link href="/products" onClick={(event) => event.preventDefault()}>
        Products
      </Link>
      <Link href="/#details">Details</Link>
      <Link href="https://example.com" target="_blank">
        External
      </Link>
      <Link href="/news" target="_blank">
        New tab
      </Link>
      <Link href="/file.pdf" download>
        Download
      </Link>
    </>,
  );
}

it("grows on navigation, completes on route commit and disappears", () => {
  const view = renderNavigation();
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "Products" }));
  const progress = screen.getByRole("progressbar", { hidden: true });
  expect(progress.parentElement).toHaveAttribute("aria-hidden", "true");
  expect(progress.firstElementChild).toHaveStyle({ transform: "translateX(-92%)" });
  act(() => vi.advanceTimersByTime(1000));
  expect(progress.firstElementChild).not.toHaveStyle({ transform: "translateX(-92%)" });

  navigation.pathname = "/products";
  view.rerender(<NavigationProgress />);
  expect(progress.firstElementChild).toHaveStyle({ transform: "translateX(-0%)" });
  act(() => vi.advanceTimersByTime(400));
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();
});

it.each(["Details", "External", "New tab", "Download"])("ignores %s links", (name) => {
  renderNavigation();
  fireEvent.click(screen.getByRole("link", { name }));
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();
});

it("ignores modified clicks", () => {
  renderNavigation();
  fireEvent.click(screen.getByRole("link", { name: "Products" }), { ctrlKey: true });
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();
});

it("handles programmatic and query-only navigation and clears abandoned navigation", () => {
  const view = render(<NavigationProgress />);
  act(() => startNavigationProgress("/?page=2"));
  expect(screen.getByRole("progressbar", { hidden: true })).toBeInTheDocument();
  navigation.search = "page=2";
  view.rerender(<NavigationProgress />);
  act(() => vi.advanceTimersByTime(400));
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();

  act(() => startNavigationProgress("/news"));
  act(() => vi.advanceTimersByTime(30_400));
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();
});

it("shows progress for browser history navigation and cleans up timers on unmount", () => {
  const view = render(<NavigationProgress />);
  window.history.replaceState(null, "", "/news");
  act(() => window.dispatchEvent(new PopStateEvent("popstate")));
  expect(screen.getByRole("progressbar", { hidden: true })).toBeInTheDocument();
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it.each([80, -80])("does not start navigation progress after dragging a link by %s pixels", (distance) => {
  renderNavigation();
  const link = screen.getByRole("link", { name: "Products" });
  fireEvent(link, new MouseEvent("pointerdown", { bubbles: true, clientX: 100, clientY: 30 }));
  fireEvent(link, new MouseEvent("pointermove", { bubbles: true, clientX: 100 + distance, clientY: 30 }));
  fireEvent(link, new MouseEvent("pointerup", { bubbles: true, clientX: 100 + distance, clientY: 30 }));
  fireEvent.click(link, { detail: 1 });
  expect(screen.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();

  fireEvent(link, new MouseEvent("pointerdown", { bubbles: true, clientX: 100, clientY: 30 }));
  fireEvent.click(link, { detail: 1 });
  expect(screen.getByRole("progressbar", { hidden: true })).toBeInTheDocument();
});

it("keeps keyboard navigation working after a drag", () => {
  renderNavigation();
  const link = screen.getByRole("link", { name: "Products" });
  fireEvent(link, new MouseEvent("pointerdown", { bubbles: true, clientX: 100, clientY: 30 }));
  fireEvent(link, new MouseEvent("pointermove", { bubbles: true, clientX: 20, clientY: 30 }));
  fireEvent.click(link, { detail: 0 });
  expect(screen.getByRole("progressbar", { hidden: true })).toBeInTheDocument();
});
