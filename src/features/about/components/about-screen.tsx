import Image from "next/image";
import { useTranslations } from "next-intl";

import { AboutCta } from "./about-cta";
import { AboutHero } from "./about-hero";
import { AboutNarrative } from "./about-narrative";
import { AboutValues } from "./about-values";
import { TrustedPartners } from "./trusted-partners";

export function AboutScreen() {
  const t = useTranslations("About");
  return (
    <div className="bg-[#f9fafb]">
      <AboutHero />
      <div className="mx-auto w-[calc(100%_-_40px)] max-w-[1240px] pb-12 pt-8 sm:w-[calc(100%_-_64px)] xl:w-[calc(100%_-_80px)]">
        <div className="grid items-center gap-6 lg:grid-cols-[638fr_552fr] lg:gap-[50px]">
          <div className="relative aspect-[638/440] overflow-hidden rounded-3xl">
            <Image
              src="/about/about-laboratory.png"
              alt={t("imageAlt")}
              fill
              sizes="(min-width: 1320px) 638px, (min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <AboutNarrative />
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-[50px]">
          <AboutValues />
          <TrustedPartners />
        </div>

        <div className="mt-12">
          <AboutCta />
        </div>
      </div>
    </div>
  );
}
