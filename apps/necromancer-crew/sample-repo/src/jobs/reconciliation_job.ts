export interface ReconciliationRow {
  orderId: string;
  expectedCents: number;
  settledCents: number;
}

/** Compares daily order totals against settled ledger totals to flag discrepancies. */
export function findSettlementDiscrepancies(rows: ReconciliationRow[]): ReconciliationRow[] {
  return rows.filter((r) => r.expectedCents !== r.settledCents);
}
