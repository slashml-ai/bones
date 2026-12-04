import type { CaptureReceipt, RefundReceipt, VoidReceipt } from "../types/commerce.js";

export interface ProcessorCaptureInput {
  accountRef: string;
  amountCents: number;
  referenceId: string;
}

export interface ProcessorRefundInput {
  receiptId: string;
  accountRef: string;
  amountCents: number;
  reason: string;
}

export interface ProcessorVoidInput {
  authorizationId: string;
  accountRef: string;
  reason: string;
}

/** Upstream card processor HTTP gateway client (typical latency 120-900ms). */
export const processor = {
  async authorizeAndCapture(input: ProcessorCaptureInput): Promise<CaptureReceipt> {
    return {
      receiptId: `rcpt_${input.referenceId}`,
      processorRef: `proc_${Date.now()}`,
      capturedCents: input.amountCents,
      capturedAt: new Date().toISOString(),
    };
  },

  async issueRefund(input: ProcessorRefundInput): Promise<RefundReceipt> {
    return {
      refundId: `rfnd_${input.receiptId}`,
      processorRef: `proc_rf_${Date.now()}`,
      refundedCents: input.amountCents,
      status: "succeeded",
    };
  },

  async voidAuthorization(input: ProcessorVoidInput): Promise<VoidReceipt> {
    return {
      voidId: `void_${input.authorizationId}`,
      processorRef: `proc_vd_${Date.now()}`,
      authorizationId: input.authorizationId,
      status: "voided",
    };
  },
};
