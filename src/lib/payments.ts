import { createHmac, timingSafeEqual } from "node:crypto";

export interface PaymentConfig {
  configured: boolean;
  provider: "razorpay" | "none";
  keyId: string;
  keySecret: string;
  label: string;
}

/**
 * Online payments use Razorpay when RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are
 * configured. Without keys, invoices are settled offline by the team (bank
 * transfer / UPI recorded manually) and no payment button is shown.
 */
export function getPaymentConfig(): PaymentConfig {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (keyId && keySecret) {
    return { configured: true, provider: "razorpay", keyId, keySecret, label: "Razorpay" };
  }
  return { configured: false, provider: "none", keyId: "", keySecret: "", label: "Offline settlement" };
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

function authHeader(keyId: string, keySecret: string): string {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

/** Creates a Razorpay order for an invoice amount (whole rupees → paise). */
export async function createRazorpayOrder(input: {
  amountInr: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ ok: true; order: RazorpayOrder } | { ok: false; error: string }> {
  const config = getPaymentConfig();
  if (!config.configured) return { ok: false, error: "Online payments are not configured." };
  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader(config.keyId, config.keySecret),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(input.amountInr * 100),
        currency: "INR",
        receipt: input.receipt.slice(0, 40),
        notes: input.notes,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const payload = (await response.json().catch(() => null)) as
      | (RazorpayOrder & { error?: { description?: string; message?: string } })
      | null;
    if (!response.ok || !payload?.id) {
      const detail = payload?.error?.description || payload?.error?.message || `Razorpay responded with ${response.status}`;
      console.error("[payments] order creation failed:", detail);
      return { ok: false, error: "The payment gateway could not start this payment. Please try again or use bank transfer." };
    }
    return { ok: true, order: { id: payload.id, amount: payload.amount, currency: payload.currency, status: payload.status } };
  } catch (error) {
    console.error("[payments] order request failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "Could not reach the payment gateway. Please try again in a moment." };
  }
}

export interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
}

/** Fetches a payment from Razorpay so settlement is verified server-side. */
export async function fetchRazorpayPayment(
  paymentId: string,
): Promise<{ ok: true; payment: RazorpayPayment } | { ok: false; error: string }> {
  const config = getPaymentConfig();
  if (!config.configured) return { ok: false, error: "Online payments are not configured." };
  try {
    const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: authHeader(config.keyId, config.keySecret) },
      signal: AbortSignal.timeout(15_000),
    });
    const payload = (await response.json().catch(() => null)) as RazorpayPayment | null;
    if (!response.ok || !payload?.id) {
      return { ok: false, error: "The payment could not be verified with the gateway." };
    }
    return { ok: true, payment: payload };
  } catch (error) {
    console.error("[payments] verification request failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "Could not reach the payment gateway to verify this payment." };
  }
}

/** Verifies the Razorpay checkout signature: HMAC-SHA256(order_id|payment_id, key_secret). */
export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const config = getPaymentConfig();
  if (!config.configured) return false;
  const expected = createHmac("sha256", config.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature || "");
  return expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer);
}
