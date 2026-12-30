import { TickCircle } from "iconsax-reactjs";

import { useTranslations } from "next-intl";

export function AboutValues() {
  const t = useTranslations("About");
  const advantageKeys = ["advantage1", "advantage2", "advantage3", "advantage4"] as const;
  return (
    <section className="rounded-lg bg-white p-4" aria-labelledby="about-values-title">
      <h2 id="about-values-title" className="text-[29px] font-semibold leading-[42px] text-[#0f3678] sm:text-[2rem]">
        {t("whyChoose")}
      </h2>
      <ul className="mt-4 space-y-4">
        {advantageKeys.map((key) => (
          <li key={key} className="flex items-start gap-1 text-[1rem] font-semibold leading-6 text-[#1f5fa8]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g clip-path="url(#clip0_15550_25584)">
                <path d="M20.3332 11.2335V12.0002C20.3321 13.7972 19.7503 15.5458 18.6743 16.9851C17.5983 18.4244 16.0859 19.4773 14.3626 19.9868C12.6394 20.4963 10.7976 20.4351 9.1119 19.8124C7.42624 19.1896 5.98705 18.0386 5.00897 16.5311C4.03089 15.0236 3.56633 13.2403 3.68457 11.4471C3.80281 9.65402 4.49751 7.94715 5.66507 6.58111C6.83263 5.21506 8.41049 4.26303 10.1633 3.867C11.9162 3.47097 13.7501 3.65216 15.3915 4.38355M20.3332 5.33355L11.9998 13.6752L9.49984 11.1752" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" stroke="#12B76A" />
              </g>
              <defs>
                <clipPath id="clip0_15550_25584">
                  <rect width="20" height="20" fill="white" transform="translate(2 2)" />
                </clipPath>
              </defs>
            </svg>

            {t(key)}
          </li>
        ))}
      </ul>
    </section>
  );
}
