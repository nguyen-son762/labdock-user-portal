export const NAVIGATION_PROGRESS_EVENT = "labdock:navigation-start";

export function startNavigationProgress(href: string) {
  if (typeof window === "undefined") return;

  const destination = new URL(href, window.location.href);
  if (
    destination.origin !== window.location.origin ||
    (destination.pathname === window.location.pathname && destination.search === window.location.search)
  ) {
    return;
  }

  window.dispatchEvent(new Event(NAVIGATION_PROGRESS_EVENT));
}
