import { ArrowRight } from "iconsax-reactjs";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

export function AboutCta() {
  const t = useTranslations("About");
  return (
    <section
      className="relative flex min-h-[153px] flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl px-5 pb-4 pt-6 text-center"
      aria-labelledby="about-cta-title"
    >
      <Image src="/about/about-cta-bg.png" alt="" fill sizes="1240px" className="object-cover" />
      <Image
        src="/auth/pattern.png"
        alt=""
        width={515}
        height={364}
        className="absolute -left-10 -top-[100px] h-[364px] w-[515px] rotate-180 opacity-50 mix-blend-lighten"
      />
      <Image
        src="/auth/pattern.png"
        alt=""
        width={515}
        height={364}
        className="absolute -top-7 right-0 h-[364px] w-[515px] opacity-50 mix-blend-lighten"
      />
      <h2
        id="about-cta-title"
        className="relative text-2xl font-semibold leading-tight text-white sm:text-[2rem] sm:leading-[41px]"
      >
        {t("cta")}
      </h2>
      <Button
        asChild
        variant="brand"
        className="relative h-14 rounded-full py-1.5 pl-[18px] pr-1.5 text-[1rem] font-normal"
      >
        <Link href="/products">
          {t("explore")}
          <span className="flex size-11 items-center justify-center rounded-full bg-[#efa33b]">
            <ArrowRight className="size-6" aria-hidden="true" />
          </span>
        </Link>
      </Button>
    </section>
  );
}
