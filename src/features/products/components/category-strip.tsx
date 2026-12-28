"use client";

import { ArrowRight } from "iconsax-reactjs";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Autoplay, Grid } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { SwiperNavigation } from "@/components/ui/swiper-navigation";
import { useCarouselAutoplay } from "@/components/ui/use-carousel-autoplay";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/class-names";

import type { CatalogCategoryOption } from "../products.types";
import { resolveProductMediaUrl } from "../utils/product-display";

import "swiper/css";
import "swiper/css/grid";

export function CategoryStrip({
  categories,
  selectedCategoryId,
  title = "All categories",
  headingLevel = "h2",
}: {
  categories: readonly CatalogCategoryOption[];
  selectedCategoryId?: string;
  title?: string;
  headingLevel?: "h1" | "h2";
}) {
  const t = useTranslations("Catalog");
  const searchParams = useSearchParams();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  useCarouselAutoplay(swiper);
  const [edgeState, setEdgeState] = useState({ beginning: true, end: false, locked: false });
  const updateEdges = (instance: SwiperInstance) => {
    setEdgeState({ beginning: instance.isBeginning, end: instance.isEnd, locked: instance.isLocked });
  };

  if (categories.length === 0) return null;
  const Heading = headingLevel;

  return (
    <section aria-labelledby="categories-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Heading id="categories-title" className="text-xl font-medium leading-[30px] text-[#0f3678]">
          {title}
        </Heading>
        <SwiperNavigation
          isLocked={edgeState.locked}
          label={t("categoryCarousel")}
          tone="orange"
          previousDisabled={!swiper || edgeState.beginning}
          nextDisabled={!swiper || edgeState.end}
          onPrevious={() => swiper?.slidePrev()}
          onNext={() => swiper?.slideNext()}
        />
      </div>
      <Swiper
        modules={[A11y, Autoplay, Grid]}
        slidesPerView={1.4}
        spaceBetween={16}
        grid={{ rows: 2, fill: "row" }}
        watchOverflow
        autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: false }}
        a11y={{ containerMessage: t("categoryCarousel") }}
        breakpoints={{
          640: { slidesPerView: 3, spaceBetween: 16, grid: { rows: 2, fill: "row" } },
          1024: { slidesPerView: 5, spaceBetween: 20, grid: { rows: 2, fill: "row" } },
        }}
        onSwiper={(instance) => {
          setSwiper(instance);
          updateEdges(instance);
        }}
        onLock={updateEdges}
        onUnlock={updateEdges}
        onSlideChange={updateEdges}
        onBreakpoint={updateEdges}
        onResize={updateEdges}
      >
        {categories.map((category) => {
          const params = new URLSearchParams(searchParams.toString());
          params.delete("categoryId");
          params.delete("page");
          const query = params.toString();
          const href = `/products/category/${category.slug}${query ? `?${query}` : ""}`;
          const selected = selectedCategoryId === category.id;
          const thumbnail = category.imageUrl
            ? resolveProductMediaUrl(category.imageUrl)
            : "/home/product-flask-round.png";

          return (
            <SwiperSlide key={category.id} className="!h-auto">
              <Link
                href={href}
                aria-current={selected ? "true" : undefined}
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164990] focus-visible:ring-inset",
                  selected ? "border-[#2f7bc4] bg-[#f4f9fd]" : "border-[#e4e7ec] hover:border-[#2f7bc4]",
                )}
              >
                <span className="relative block aspect-[8/5] w-full shrink-0 overflow-hidden bg-[#f5f7f8]">
                  <Image
                    src={thumbnail}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 1280px) 240px, (min-width: 1024px) 20vw, (min-width: 640px) 33vw, 75vw"
                    className="object-cover"
                  />
                </span>
                <span className="flex min-h-[104px] flex-1 flex-col gap-4 p-3">
                  <strong className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#092661]">
                    {category.name}
                  </strong>
                  <span className="mt-auto flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#f1f3f5] px-2 py-0.5 text-xs leading-4 text-[#73798f]">
                      {category.productCount === undefined
                        ? t("categoryCountUnavailable")
                        : t("productCount", { count: category.productCount })}
                    </span>
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f7fafc] text-[#407c91] transition-colors group-hover:bg-[#eaf2f9]"
                      aria-hidden="true"
                    >
                      <ArrowRight className="size-4" />
                    </span>
                  </span>
                </span>
              </Link>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
