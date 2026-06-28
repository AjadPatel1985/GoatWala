import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "./Input";

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  showAriaLabel?: string;
  hideAriaLabel?: string;
}

export function PasswordInput({
  className = "",
  showAriaLabel = "Show password",
  hideAriaLabel = "Hide password",
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        key={visible ? "password-visible" : "password-hidden"}
        type={visible ? "text" : "password"}
        autoComplete="new-password"
        className={`pr-10 ${className}`.trim()}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((p) => !p)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-text-secondary hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        aria-label={visible ? hideAriaLabel : showAriaLabel}
      >
        {visible ? (
          <EyeOff className="h-5 w-5" aria-hidden />
        ) : (
          <Eye className="h-5 w-5" aria-hidden />
        )}
      </button>
    </div>
  );
}
