import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/render-with-providers";

import {
  articleCategory,
  articleHighlights,
  articlesPage,
  highlightedNews,
  highlightedEvent,
} from "../test/article-fixtures";
import { NewsListScreen } from "./news-list-screen";

const props = { categories: [articleCategory], category: articleCategory, articles: articlesPage };

describe("news highlights", () => {
  it("shows all API highlights independently from the selected category and pagination", () => {
    renderWithProviders(
      <NewsListScreen
        {...props}
        articles={{ ...articlesPage, page: 2 }}
        highlights={{
          ...articleHighlights,
          news: [
            highlightedNews,
            {
              ...highlightedNews,
              id: "second",
              title: "Second highlight",
              slug: "second",
              categorySlug: "science",
              categoryName: "Science",
            },
          ],
        }}
      />,
    );
    const top = screen.getByRole("region", { name: "Top highlight" });
    expect(within(top).getByRole("link", { name: /New laboratory research/ })).toHaveAttribute(
      "href",
      "/news/research-updates/new-laboratory-research",
    );
    expect(within(top).getByRole("link", { name: /Second highlight/ })).toHaveAttribute("href", "/news/science/second");
    const events = screen.getByRole("region", { name: "Upcoming events" });
    expect(within(events).getByRole("link", { name: /Scientific conference/ })).toHaveAttribute(
      "href",
      "/news/events/scientific-conference",
    );
    expect(within(top).queryByText("Scientific conference")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Latest updates" })).toBeInTheDocument();
  });

  it("shows unflagged API events in the featured card and remaining calendar list", () => {
    renderWithProviders(
      <NewsListScreen
        {...props}
        highlights={{
          news: [],
          events: [
            { ...highlightedEvent, isHighlighted: false },
            {
              ...highlightedEvent,
              isHighlighted: false,
              id: "other-event",
              slug: "other-event",
              title: "Another event",
              startDate: "2026-10-15T09:00:00Z",
            },
          ],
        }}
      />,
    );
    const upcoming = screen.getByRole("region", { name: "Upcoming events" });
    expect(within(upcoming).getByRole("link", { name: "Scientific conference" })).toHaveAttribute(
      "href",
      "/news/events/scientific-conference",
    );
    const others = screen.getByRole("region", { name: "Other events" });
    expect(within(others).getByRole("link", { name: /Another event/ })).toHaveAttribute(
      "href",
      "/news/events/other-event",
    );
    expect(within(others).getByText("Oct")).toBeInTheDocument();
    expect(within(others).getByText("15")).toBeInTheDocument();
    expect(screen.queryByText("Marina Bay Sands")).not.toBeInTheDocument();
  });

  it("does not promote the first feed article when highlights are empty", () => {
    renderWithProviders(<NewsListScreen {...props} highlights={{ news: [], events: [] }} />);
    expect(screen.queryByRole("heading", { name: "Top highlight" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Upcoming events" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /New laboratory research/ })).toBeInTheDocument();
  });

  it("shows a partial failure while keeping the feed and products link", () => {
    renderWithProviders(<NewsListScreen {...props} highlights={null} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Highlighted news and events could not be loaded.");
    expect(screen.getByRole("link", { name: /New laboratory research/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore products/ })).toBeInTheDocument();
  });
});
