import Image from "next/image";
import { useTranslations } from "next-intl";

import { partnerPlaceholders } from "../about.data";

export function TrustedPartners() {
  const t = useTranslations("About");
  return (
    <section className="rounded-lg bg-white p-4" aria-labelledby="trusted-partners-title">
      <h2
        id="trusted-partners-title"
        className="text-[29px] font-semibold leading-[42px] text-[#0f3678] sm:text-[2rem]"
      >
        {t("partners")}
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
        {partnerPlaceholders.map((partner) => (
          <li
            key={partner.id}
            className="flex h-[94px] min-w-0 items-center justify-center rounded border border-[#e9eaeb] bg-white px-1"
          >
            <Image src="/about/medicore-mark.svg" alt="" width={32} height={32} className="size-7 shrink-0" />
            <span className="whitespace-nowrap text-[0.875rem] font-semibold text-[#051a50] sm:text-[1rem]">
              {partner.name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
