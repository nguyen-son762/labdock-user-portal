import { articleHighlightsSchema, articlesPageSchema } from "./news.schema";
import { articleHighlights, articlesPage } from "../test/article-fixtures";

it("preserves location and description from lists and highlights", () => {
  const metadata = { location: "Marina Bay Sands", description: "Discover laboratory solutions." };
  const page = articlesPageSchema.parse({
    ...articlesPage,
    items: articlesPage.items.map((article) => ({ ...article, ...metadata })),
  });
  expect(page.items[0]).toMatchObject(metadata);
  const highlights = articleHighlightsSchema.parse({
    news: articleHighlights.news.map((article) => ({ ...article, ...metadata })),
    events: articleHighlights.events.map((article) => ({ ...article, ...metadata })),
  });
  expect(highlights.news[0]).toMatchObject(metadata);
  expect(highlights.events[0]).toMatchObject(metadata);
});

it.each([null, undefined, "", "   "])("accepts unavailable location and description: %s", (value) => {
  expect(() =>
    articlesPageSchema.parse({
      ...articlesPage,
      items: articlesPage.items.map((article) => ({ ...article, location: value, description: value })),
    }),
  ).not.toThrow();
});
