"use client";

import { TickCircle } from "iconsax-reactjs";
import { useTranslations } from "next-intl";

type AuthStepperProps = {
  activeStep: 1 | 2 | 3;
  steps?: readonly (readonly [string, string])[];
  ariaLabel?: string;
};

export function AuthStepper({ activeStep, steps, ariaLabel }: AuthStepperProps) {
  const t = useTranslations("Auth");
  const visibleSteps = steps ?? [
    [t("stepOne"), t("accountDetails")],
    [t("stepTwo"), t("verification")],
    [t("stepThree"), t("stepSetPassword")],
  ];
  return (
    <ol aria-label={ariaLabel ?? t("signUpProgress")} className="flex w-full items-start">
      {visibleSteps.map(([label, description], index) => {
        const step = (index + 1) as 1 | 2 | 3;
        const active = step === activeStep;
        const done = step < activeStep;

        return (
          <li key={label} className="flex min-w-0 flex-1 flex-col items-center text-center">
            <div className="flex h-4 w-full items-center">
              {index > 0 ? (
                <span className={`h-0.5 flex-1 ${done || active ? "bg-[#0f3678]" : "bg-[#c8d0d9]"}`} />
              ) : (
                <span className="flex-1" />
              )}
              <span className="flex size-4 shrink-0 items-center justify-center">
                {done || active ? (
                  <TickCircle variant="Bold" className="size-4 text-[#0f3678]" aria-hidden="true" />
                ) : (
                  <span className="size-4 rounded-full border-2 border-[#c8d0d9] bg-white" />
                )}
              </span>
              {index < visibleSteps.length - 1 ? (
                <span className={`h-0.5 flex-1 ${done ? "bg-[#0f3678]" : "bg-[#c8d0d9]"}`} />
              ) : (
                <span className="flex-1" />
              )}
            </div>
            <span
              aria-current={active ? "step" : undefined}
              className={`px-4 text-sm leading-5 ${active || done ? "text-[#0f3678]" : "text-[#868da5]"}`}
            >
              {label}
            </span>
            <span className={`text-[14px] leading-[1.2] ${active || done ? "text-[#0f3678]" : "text-[#868da5]"}`}>
              {description}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
