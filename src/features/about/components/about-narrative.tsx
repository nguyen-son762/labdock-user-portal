import { useTranslations } from "next-intl";

export function AboutNarrative() {
  const t = useTranslations("About");
  return (
    <div className="space-y-4 text-[1rem] leading-6 text-[#2e3038]">
      <p>{t("paragraph1")}</p>
      <p>{t("paragraph2")}</p>
    </div>
  );
}
