import { useTranslations } from "next-intl";

import { Alert } from "@/components/ui/alert";

import type { ArticleCategory, ArticleHighlights, ArticlesPage } from "../schemas/news.schema";
import { FeaturedArticle } from "./featured-article";
import { NewsFeed } from "./news-feed";
import { NewsHighlightCarousel } from "./news-highlight-carousel";
import { NewsHero } from "./news-hero";
import { NewsSidebar } from "./news-sidebar";

export function NewsListScreen({
  categories,
  category,
  articles,
  highlights,
}: {
  categories: ArticleCategory[];
  category?: ArticleCategory;
  articles: ArticlesPage;
  highlights: ArticleHighlights | null;
}) {
  const t = useTranslations("News");
  return (
    <div className="bg-[#f7fbff]">
      <NewsHero />
      <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-8 sm:px-10 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:gap-4 xl:px-0">
        <div className="min-w-0 space-y-12">
          {highlights === null ? <Alert>{t("highlightsLoadError")}</Alert> : null}
          {highlights && highlights.news.length > 0 ? (
            <section aria-labelledby="top-highlight-heading">
              <h2 id="top-highlight-heading" className="text-[32px] font-semibold leading-none text-[#0f3678]">
                {t("highlight")}
              </h2>
              <NewsHighlightCarousel>
                {highlights.news.map((article, index) => (
                  <FeaturedArticle
                    key={article.id}
                    article={article}
                    category={{ id: article.categoryId, slug: article.categorySlug, name: article.categoryName }}
                    priority={index === 0}
                  />
                ))}
              </NewsHighlightCarousel>
            </section>
          ) : null}
          <NewsFeed categories={categories} category={category} articles={articles} />
        </div>
        <NewsSidebar events={highlights?.events ?? []} />
      </div>
    </div>
  );
}
