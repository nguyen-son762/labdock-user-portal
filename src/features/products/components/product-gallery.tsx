"use client";

import { ArrowLeft2, ArrowRight2 } from "iconsax-reactjs";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Autoplay, Thumbs } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Button } from "@/components/ui/button";
import { useCarouselAutoplay } from "@/components/ui/use-carousel-autoplay";
import { cn } from "@/lib/class-names";

import "swiper/css";
import "swiper/css/thumbs";

export function ProductGallery({ images, productName }: { images: string[]; productName: string }) {
  const t = useTranslations("Product");
  const [mainSwiper, setMainSwiper] = useState<SwiperInstance | null>(null);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  useCarouselAutoplay(mainSwiper);

  return (
    <section aria-label={t("gallery", { name: productName })} className="grid gap-4 sm:grid-cols-[100px_minmax(0,1fr)]">
      <Swiper
        modules={[A11y]}
        direction="horizontal"
        slidesPerView="auto"
        spaceBetween={16}
        watchSlidesProgress
        a11y={{ containerMessage: t("thumbnails", { name: productName }) }}
        breakpoints={{ 640: { direction: "vertical" } }}
        onSwiper={setThumbsSwiper}
        className={cn("w-full sm:h-[500px]", images.length <= 4 && "[&_.swiper-wrapper]:justify-center")}
      >
        {images.map((image, index) => (
          <SwiperSlide key={image} className="!h-auto !w-20 sm:!w-full">
            <Button
              type="button"
              variant="outline"
              aria-label={t("viewImage", { index: index + 1 })}
              aria-pressed={activeIndex === index}
              onClick={() => mainSwiper?.slideTo(index)}
              className={cn(
                "relative aspect-square h-auto w-full overflow-hidden rounded-lg border bg-white p-0 shadow-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164990]",
                activeIndex === index ? "border-2 border-[#f3a132]" : "border-[#e3e8ee] hover:border-[#9fd0f2]",
              )}
            >
              <Image src={image} alt="" fill unoptimized sizes="96px" className="object-contain p-2" />
            </Button>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="relative min-w-0">
        <Swiper
          modules={[A11y, Autoplay, Thumbs]}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          loop={images.length > 1}
          watchOverflow
          slidesPerView={1}
          spaceBetween={12}
          thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
          a11y={{ containerMessage: t("productImages", { name: productName }) }}
          onSwiper={setMainSwiper}
          onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
          className="h-[430px] w-full overflow-hidden rounded-2xl border border-[#ecf0f3] bg-white sm:h-[500px]"
        >
          {images.map((image, index) => (
            <SwiperSlide key={`main-${image}`} className="relative h-[430px] sm:h-[500px]">
              <Image
                src={image}
                alt={index === 0 ? productName : t("imageAlt", { name: productName, index: index + 1 })}
                fill
                unoptimized
                priority={index === 0}
                sizes="(min-width: 1024px) 590px, 90vw"
                className="object-contain p-8 sm:p-16"
              />
            </SwiperSlide>
          ))}
        </Swiper>
        {images.length > 1 ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("previousImage")}
              onClick={() => mainSwiper?.slidePrev()}
              className="absolute left-4 top-1/2 z-10 size-10 -translate-y-1/2 rounded-full border-[#e3e8ee] bg-white/90 text-[#164990] shadow-md hover:bg-white"
            >
              <ArrowLeft2 className="size-5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("nextImage")}
              onClick={() => mainSwiper?.slideNext()}
              className="absolute right-4 top-1/2 z-10 size-10 -translate-y-1/2 rounded-full border-[#e3e8ee] bg-white/90 text-[#164990] shadow-md hover:bg-white"
            >
              <ArrowRight2 className="size-5" aria-hidden="true" />
            </Button>
          </>
        ) : null}
      </div>
    </section>
  );
}
