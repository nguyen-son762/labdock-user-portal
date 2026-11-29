"use client";

import { ArrowRight, TickCircle } from "iconsax-reactjs";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

function maskEmail(email: string): string {
  const separator = email.lastIndexOf("@");
  if (separator < 1) return email;
  const local = email.slice(0, separator);
  if (/[*•]/.test(local)) return email;
  return `${local[0]}•••••${local.length > 1 ? local.at(-1) : ""}${email.slice(separator)}`;
}

export function SignupWelcome({ email }: { email: string }) {
  const t = useTranslations("Auth");
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-center pt-8 text-center sm:pt-12">
      <span
        className="flex size-[68px] items-center justify-center rounded-full bg-green-100 text-green-600"
        aria-hidden="true"
      >
        <TickCircle className="size-8" />
      </span>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-[28px] font-semibold leading-tight text-[var(--auth-ink)] outline-none sm:text-[32px] sm:leading-[43px]"
      >
        {t("welcomeTitle")}
      </h2>
      <p role="status" className="mt-3 max-w-[800px] break-words text-base leading-6 text-[#868da5]">
        {t("accountReady", { email: maskEmail(email) })}
      </p>
      <Button asChild variant="brand" size="auth" className="mt-10 min-h-11 shadow-none sm:mt-14 sm:min-h-0">
        <Link href="/">
          {t("browseProducts")}
          <ArrowRight className="ml-2 size-3.5" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
