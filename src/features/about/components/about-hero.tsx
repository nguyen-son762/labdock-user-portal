import Image from "next/image";
import { useTranslations } from "next-intl";

import { Breadcrumbs } from "@/components/shared/breadcrumbs";

export function AboutHero() {
  const t = useTranslations("About");
  const tMetadata = useTranslations("RouteMetadata");

  return (
    <section className="relative overflow-hidden bg-[#eaf7ff]" aria-labelledby="about-title">
      <Image src="/about/about-hero-bg.png" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="relative mx-auto flex w-[calc(100%_-_40px)] max-w-[1240px] flex-col items-center justify-between sm:w-[calc(100%_-_64px)] md:min-h-[360px] md:flex-row xl:w-[calc(100%_-_80px)]">
        <div className="z-10 flex w-full flex-col items-start gap-3 py-8 md:w-1/2">
          <Breadcrumbs items={[{ label: t("home"), href: "/" }, { label: tMetadata("about") }]} />
          <h1 id="about-title" className="text-[2rem] font-semibold leading-[42px] text-[#0f3678]">
            {t("title")}
          </h1>
          <p className="text-[0.875rem] leading-5 text-[#051a50]">{t("subtitle")}</p>
        </div>

        <div className="relative aspect-[575/360] w-full max-w-[575px] md:w-1/2">
          <Image
            src="/about/about-hero-equipment.png"
            alt=""
            fill
            priority
            sizes="(min-width: 1200px) 575px, (min-width: 768px) 50vw, 100vw"
            className="scale-[1.25] object-contain md:translate-x-6 md:translate-y-5"
          />
        </div>
      </div>
    </section>
  );
}
