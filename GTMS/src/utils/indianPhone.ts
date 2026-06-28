export function extractIndian10Digits(value: string): string {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return digits.slice(0, 10);
}

export function toIndianE164(local10: string): string {
  return `+91${extractIndian10Digits(local10)}`;
}

export function isValidIndianPhone(local10: string): boolean {
  return /^\d{10}$/.test(extractIndian10Digits(local10));
}
