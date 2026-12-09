"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { type FieldValues, type Path, useFormContext } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  TextField,
} from "@/components/reusable-ui-blocks/form";
import { Input } from "@/components/ui/input";

const otpSlots = ["one", "two", "three", "four", "five", "six"] as const;

export function PasswordField({
  name = "password",
  label = "Password",
  newPassword = false,
  description,
}: {
  name?: string;
  label?: string;
  newPassword?: boolean;
  description?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      name={name}
      label={label}
      type={visible ? "text" : "password"}
      autoComplete={newPassword ? "new-password" : "current-password"}
      required
      description={description}
      action={() => setVisible((value) => !value)}
      actionLabel={visible ? "Hide password" : "Show password"}
      actionPressed={visible}
      icon={visible ? <EyeOff /> : <Eye />}
    />
  );
}

export function OtpField({ description }: { description?: string }) {
  const { control } = useFormContext();
  const [focused, setFocused] = useState(false);

  return (
    <FormField
      control={control}
      name="otp"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="auth-otp-label">Verification code</FormLabel>
          <div className="auth-otp-input-wrap">
            <div className="auth-otp-boxes">
              {otpSlots.map((slot, index) => {
                const value = String(field.value ?? "");
                const digit = value[index] ?? "";
                const activeIndex = Math.min(value.length, 5);
                const active = focused && index === activeIndex;

                return (
                  <span
                    className={`auth-otp-box${digit ? " is-filled" : ""}${active ? " is-focused" : ""}`}
                    key={slot}
                  >
                    {digit}
                  </span>
                );
              })}
            </div>
            <FormControl>
              <Input
                {...field}
                value={String(field.value ?? "")}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className="auth-otp-native-input"
                autoFocus
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  field.onBlur();
                }}
                onChange={(event) => {
                  field.onChange(
                    event.currentTarget.value.replace(/\D/g, "").slice(0, 6),
                  );
                }}
              />
            </FormControl>
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage role="alert" />
        </FormItem>
      )}
    />
  );
}

export function applyServerFieldErrors<T extends FieldValues>(
  form: ReturnType<typeof useFormContext<T>> | undefined,
  errors: Record<string, string>,
  fields: readonly Path<T>[],
) {
  if (!form) return;
  for (const field of fields) {
    if (errors[field]) {
      form.setError(field, { type: "server", message: errors[field] });
    }
  }
}
