import { ArrowRight } from "iconsax-reactjs";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import type { HighlightedArticle } from "../schemas/news.schema";
import { UpcomingEvents } from "./upcoming-events";

export function NewsSidebar({ events = [] }: { events?: HighlightedArticle[] }) {
  const t = useTranslations("News");
  return (
    <aside className="min-w-0 space-y-4">
      {events.length > 0 ? <UpcomingEvents events={events} /> : null}
      <section className="relative isolate overflow-hidden rounded-xl px-3 py-6 text-center text-white">
        <Image src="/news/research-cta.png" alt="" fill sizes="404px" className="-z-20 object-cover" />
        <Image
          src="/news/pattern.png"
          alt=""
          fill
          sizes="404px"
          className="pointer-events-none -z-10 object-cover opacity-50 mix-blend-lighten"
        />
        <h2 className="mx-auto max-w-[340px] text-2xl font-semibold leading-8">{t("researchInstitutions")}</h2>
        <Button asChild variant="brand" className="mt-4 h-14 pl-[18px] pr-1.5 text-base font-normal">
          <Link href="/products">
            {t("exploreProducts")}
            <span className="flex size-11 items-center justify-center rounded-full bg-[#efa33b]">
              <ArrowRight className="size-6" aria-hidden="true" />
            </span>
          </Link>
        </Button>
      </section>
    </aside>
  );
}
