import { Clock, Calendar } from "iconsax-reactjs";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import type { HighlightedArticle } from "../schemas/news.schema";
import { formatNewsDate } from "../utils/news-formatters";
import { getArticlePath } from "../utils/news-paths";
import { ArticleLocation } from "./article-location";

export function UpcomingEvents({ events }: { events: HighlightedArticle[] }) {
  const t = useTranslations("News");
  const locale = useLocale();
  const [featured, ...otherEvents] = events;
  if (!featured) return null;
  const dateLocale = locale === "vi" ? "vi-VN" : "en-GB";
  return (
    <div className="space-y-4">
      <section
        aria-labelledby="upcoming-events-heading"
        className="min-h-[292px] rounded-[24px] bg-gradient-to-b from-[#75b5e2] to-[#f7fbff] p-4 text-[#051a50]"
      >
        <div className="flex items-center gap-2">
          <Image src="/news/Category.svg" alt="" width={56} height={56} className="size-14 shrink-0" />
          <h2 id="upcoming-events-heading" className="text-2xl font-semibold leading-8">
            {t("upcoming")}
          </h2>
        </div>
        <Link
          href={getArticlePath(featured.categorySlug, featured.slug)}
          className="mt-5 block rounded text-base font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164990]"
        >
          {featured.title}
        </Link>
        {featured.description ? <p className="mt-2 text-sm leading-6">{featured.description}</p> : null}
        <div className="mt-5 flex flex-col items-start gap-1 text-sm text-[#73798f]">
          <time
            dateTime={featured.startDate}
            className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5"
          >
            <Calendar variant="Bold" className="size-3 text-[#1f5fa8]" aria-hidden="true" />
            {formatNewsDate(featured.startDate, locale)}
          </time>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5">
            <Clock variant="Bold" className="size-3 text-[#1f5fa8]" aria-hidden="true" />
            {new Intl.DateTimeFormat(dateLocale, {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
              timeZone: "UTC",
            }).format(new Date(featured.startDate))}{" "}
            UTC
          </span>
          <ArticleLocation location={featured.location} />
        </div>
      </section>
      {otherEvents.length > 0 ? (
        <section aria-labelledby="other-events-heading" className="rounded-[24px] border border-[#ecf0f3] bg-white p-4">
          <h2 id="other-events-heading" className="text-2xl font-semibold text-[#051a50]">
            {t("otherEvents")}
          </h2>
          <div className="mt-4 space-y-2">
            {otherEvents.map((event) => (
              <Link
                key={event.id}
                href={getArticlePath(event.categorySlug, event.slug)}
                className="group flex gap-3 rounded-lg bg-[#f4f6f8] p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164990]"
              >
                <time
                  dateTime={event.startDate}
                  className="flex w-20 shrink-0 flex-col overflow-hidden rounded-lg bg-[#ecf0f3] text-center"
                >
                  <span className="bg-[#d1ecfa] py-1 text-xs uppercase text-[#051a50]">
                    {new Intl.DateTimeFormat(dateLocale, { month: "short", timeZone: "UTC" }).format(
                      new Date(event.startDate),
                    )}
                  </span>
                  <span className="py-1 text-[32px] font-semibold leading-10 text-black">
                    {new Intl.DateTimeFormat(dateLocale, { day: "2-digit", timeZone: "UTC" }).format(
                      new Date(event.startDate),
                    )}
                  </span>
                </time>
                <div className="min-w-0 space-y-2 py-1">
                  <h3 className="text-sm font-semibold leading-5 text-[#051a50] group-hover:text-[#1f5fa8]">
                    {event.title}
                  </h3>
                  <ArticleLocation location={event.location} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
