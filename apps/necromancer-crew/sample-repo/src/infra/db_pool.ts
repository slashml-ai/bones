export interface DbClient {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  insert(table: string, row: Record<string, unknown>): Promise<{ id: string }>;
}

/**
 * Shared Postgres pool wrapper (PgBouncer runs in transaction pooling mode in prod).
 */
export const db = {
  async query<T = Record<string, unknown>>(_sql: string, _params: unknown[] = []): Promise<T[]> {
    return [];
  },

  async insert(_table: string, row: Record<string, unknown>): Promise<{ id: string }> {
    return { id: String(row.id ?? `row_${Date.now()}`) };
  },

  async withTransaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
    const txClient: DbClient = {
      query: this.query.bind(this),
      insert: this.insert.bind(this),
    };
    return fn(txClient);
  },
};
