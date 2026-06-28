import { extractIndian10Digits } from "@/utils/indianPhone";

interface IndianPhoneInputProps {
  id?: string;
  value: string;
  placeholder?: string;
  className?: string;
  onChange: (next: string) => void;
}

export function IndianPhoneInput({
  id,
  value,
  placeholder = "10-digit mobile number",
  className = "",
  onChange,
}: IndianPhoneInputProps) {
  return (
    <div className={`flex min-w-0 overflow-hidden rounded-xl border border-[#D4D2E3] bg-white ${className}`}>
      <div className="inline-flex shrink-0 items-center gap-1 border-r border-[#D4D2E3] bg-[#F5F4FA] px-3 text-sm font-medium text-[#211F54]">
        <span aria-hidden>🇮🇳</span>
        <span>+91</span>
      </div>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        maxLength={10}
        pattern="[0-9]{10}"
        value={extractIndian10Digits(value)}
        onChange={(e) => onChange(extractIndian10Digits(e.target.value))}
        placeholder={placeholder}
        className="h-11 w-full min-w-0 border-0 bg-transparent px-3 text-sm text-[#211F54] outline-none"
      />
    </div>
  );
}
