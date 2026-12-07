"use client";

import { Children, isValidElement, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Button } from "@/components/ui/button";
import { SwiperNavigation } from "@/components/ui/swiper-navigation";
import { useCarouselAutoplay } from "@/components/ui/use-carousel-autoplay";
import { cn } from "@/lib/class-names";

import "swiper/css";

export function NewsHighlightCarousel({ children }: { children: ReactNode }) {
  const t = useTranslations("News");
  const slides = Children.toArray(children);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  useCarouselAutoplay(swiper);
  return (
    <div className="mt-6 min-w-0 overflow-hidden rounded-xl bg-white">
      <Swiper
        modules={[A11y, Autoplay, Keyboard]}
        slidesPerView={1}
        spaceBetween={16}
        watchOverflow
        rewind
        keyboard={{ enabled: true, onlyInViewport: true }}
        autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: false }}
        a11y={{ containerMessage: t("highlight") }}
        onSwiper={setSwiper}
        onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={isValidElement(slide) ? slide.key : index} className="!h-auto">
            {slide}
          </SwiperSlide>
        ))}
      </Swiper>
      {slides.length > 1 ? (
        <div className="flex items-center justify-center gap-4 px-4 pb-2">
          <div className="flex items-center" aria-label={t("highlight")}>
            {slides.map((slide, index) => (
              <Button
                key={isValidElement(slide) ? slide.key : index}
                type="button"
                variant="ghost"
                size="icon"
                className="size-6 rounded-full"
                aria-label={t("goToHighlight", { number: index + 1 })}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => swiper?.slideTo(index)}
              >
                <span
                  aria-hidden="true"
                  className={cn("size-2 rounded-full bg-[#ecf0f3]", index === activeIndex && "bg-[#1f5fa8]")}
                />
              </Button>
            ))}
          </div>
          <SwiperNavigation
            label={t("highlight")}
            onPrevious={() => swiper?.slidePrev()}
            onNext={() => swiper?.slideNext()}
          />
        </div>
      ) : null}
    </div>
  );
}
