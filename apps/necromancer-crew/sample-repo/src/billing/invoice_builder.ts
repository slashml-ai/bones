export interface InvoiceLine {
  description: string;
  unitCents: number;
  qty: number;
}

export function buildInvoiceSummary(invoiceId: string, lines: InvoiceLine[]) {
  const subtotalCents = lines.reduce((acc, l) => acc + l.unitCents * l.qty, 0);
  return {
    invoiceId,
    lineCount: lines.length,
    subtotalCents,
    issuedAt: new Date().toISOString(),
  };
}
