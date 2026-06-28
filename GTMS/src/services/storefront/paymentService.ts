import type { PaymentInitiation } from "@/types/storefront";

const delay = async () => new Promise((resolve) => setTimeout(resolve, 120));

export const initiatePayment = async (
  payload: PaymentInitiation,
): Promise<{ paymentId: string; status: "initiated"; amount: number }> => {
  await delay();
  return {
    paymentId: `PAY-${Date.now()}`,
    status: "initiated",
    amount: payload.amount,
  };
};

export const verifyPayment = async (payload: {
  paymentId: string;
  signature?: string;
}): Promise<{ verified: boolean; paymentId: string }> => {
  await delay();
  return {
    verified: Boolean(payload.paymentId),
    paymentId: payload.paymentId,
  };
};

export const handlePaymentWebhook = async (payload: {
  paymentId: string;
  status: "success" | "failed";
}): Promise<{ accepted: boolean; paymentId: string; status: string }> => {
  await delay();
  return {
    accepted: true,
    paymentId: payload.paymentId,
    status: payload.status,
  };
};
