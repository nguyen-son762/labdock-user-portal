import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";

import { ArrowLeft, ArrowRight, Refresh } from "iconsax-reactjs";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

import type { useCompleteSignupMutation } from "../api/use-signup-mutation";
import type { PasswordValues } from "../schemas/signup.schema";
import { inputClassName } from "./signup-fields";

type SignupPasswordFormProps = {
  form: UseFormReturn<PasswordValues>;
  completeMutation: ReturnType<typeof useCompleteSignupMutation>;
  onSubmit: (values: PasswordValues) => void;
  errorMessage: (error: unknown) => string | null;
};

export function SignupPasswordForm({ form, completeMutation, onSubmit, errorMessage }: SignupPasswordFormProps) {
  const t = useTranslations("Auth");
  return (
    <>
      <div className="w-full pt-8 sm:pt-10">
        <h2 className="text-[32px] font-semibold leading-[43px] text-[var(--auth-ink)]">{t("setPassword")}</h2>
        <p className="mt-2 text-base leading-6 text-[#868da5]">{t("securePasswordDescription")}</p>
      </div>
      <Form {...form}>
        <form className="space-y-4 pt-6" noValidate onSubmit={form.handleSubmit(onSubmit)}>
          {errorMessage(completeMutation.error) ? <Alert>{errorMessage(completeMutation.error)}</Alert> : null}
          {(["password", "confirmPassword"] as const).map((name) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {name === "password" ? t("password") : t("confirmPassword")}{" "}
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="password"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      className={inputClassName}
                      disabled={completeMutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <Button variant="brand" size="auth" type="submit" disabled={completeMutation.isPending}>
            {completeMutation.isPending ? (
              <Refresh className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="order-2 size-3.5" aria-hidden="true" />
            )}
            {completeMutation.isPending ? t("saving") : t("createAccount")}
          </Button>
        </form>
      </Form>
      <Link
        href="/login"
        className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[#164990] hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("backToLogin")}
      </Link>
    </>
  );
}
