"use client";

import { Eye, EyeSlash } from "iconsax-reactjs";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/class-names";

type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, "type"> & {
  showLabel: string;
  hideLabel: string;
};

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ showLabel, hideLabel, className, disabled, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    const Icon = visible ? EyeSlash : Eye;

    return (
      <div className="relative">
        <Input
          {...props}
          ref={ref}
          type={visible ? "text" : "password"}
          disabled={disabled}
          className={cn(className, "pr-12")}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 size-11 -translate-y-1/2 text-muted-foreground hover:bg-transparent"
          aria-label={visible ? hideLabel : showLabel}
          aria-controls={props.id}
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
        >
          <Icon className="size-5" aria-hidden="true" />
        </Button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";
