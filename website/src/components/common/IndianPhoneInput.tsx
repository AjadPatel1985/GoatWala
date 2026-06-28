import { extractIndian10Digits } from "../../utils/indianPhone";

type IndianPhoneInputProps = {
  id?: string;
  name?: string;
  value: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  className?: string;
  onChange: (next: string) => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function IndianPhoneInput({
  id,
  name,
  value,
  required,
  autoComplete = "tel-national",
  placeholder = "10-digit mobile number",
  className = "",
  onChange,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: IndianPhoneInputProps) {
  return (
    <div
      className={`mt-1 flex min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 ${className}`}
    >
      <div className="inline-flex shrink-0 items-center gap-1 border-r border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700">
        <span aria-hidden>🇮🇳</span>
        <span>+91</span>
      </div>
      <input
        id={id}
        name={name}
        type="tel"
        required={required}
        autoComplete={autoComplete}
        inputMode="numeric"
        maxLength={10}
        aria-invalid={ariaInvalid === true ? true : undefined}
        aria-describedby={ariaDescribedBy}
        value={extractIndian10Digits(value)}
        onChange={(e) => onChange(extractIndian10Digits(e.target.value))}
        placeholder={placeholder}
        className="w-full min-w-0 border-0 px-3 py-2.5 text-slate-900 outline-none"
      />
    </div>
  );
}
