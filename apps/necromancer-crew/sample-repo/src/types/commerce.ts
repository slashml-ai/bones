export interface MoneyCents {
  amountCents: number;
  currency: "USD" | "EUR" | "GBP";
}

export interface SettlementRequest {
  txId: string;
  orderId: string;
  accountRef: string;
  grossCents: number;
  voucherSpec?: string;
  idempotencyKey?: string;
}

export interface CaptureReceipt {
  receiptId: string;
  processorRef: string;
  capturedCents: number;
  capturedAt: string;
}

export interface RefundRequest {
  orderId: string;
  receiptId: string;
  accountRef: string;
  refundCents: number;
  reason: string;
  idempotencyKey?: string;
}

export interface RefundReceipt {
  refundId: string;
  processorRef: string;
  refundedCents: number;
  status: "succeeded" | "pending";
}

export interface VoidRequest {
  orderId: string;
  authorizationId: string;
  accountRef: string;
  reason: string;
  idempotencyKey?: string;
}

export interface VoidReceipt {
  voidId: string;
  processorRef: string;
  authorizationId: string;
  status: "voided";
}
