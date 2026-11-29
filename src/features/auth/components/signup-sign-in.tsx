import { Refresh } from "iconsax-reactjs";
import { useTranslations } from "next-intl";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export function SignupSignIn({ pending, onRetry }: { pending: boolean; onRetry: () => void }) {
  const t = useTranslations("Auth");

  return (
    <div className="flex flex-col items-center gap-5 pt-8 text-center sm:pt-12">
      <h2 className="text-[28px] font-semibold text-[var(--auth-ink)] sm:text-[32px]">
        {pending ? t("loggingIn") : t("accountCreated")}
      </h2>
      {pending ? (
        <p role="status" className="flex items-center gap-2 text-sm text-[#868da5]">
          <Refresh className="size-4 animate-spin" aria-hidden="true" />
          {t("signingInAccount")}
        </p>
      ) : (
        <>
          <Alert>{t("autoLoginFailed")}</Alert>
          <Button variant="brand" onClick={onRetry}>
            {t("retryLogin")}
          </Button>
          <Link href="/login" className="text-sm font-medium text-[#164990] hover:underline">
            {t("backToLogin")}
          </Link>
        </>
      )}
    </div>
  );
}
