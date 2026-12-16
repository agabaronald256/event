import { Pool, PoolClient, QueryResultRow, types } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export interface FindOptions {
  sort?: { column: string; ascending?: boolean };
  range?: [number, number];
  select?: string;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX || 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ...(process.env.PGSSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {}),
});

// The old Supabase client exposed numeric columns as JavaScript numbers.
// Keep that behavior for existing totals, ratios, and analytics.
types.setTypeParser(20, value => Number(value));
types.setTypeParser(1700, value => Number(value));

const RELATIONS: Record<string, Record<string, string>> = {
  events: { organizer_id: 'users' },
  orders: { event_id: 'events', user_id: 'users' },
  tickets: { event_id: 'events', user_id: 'users', order_id: 'orders' },
  payment_logs: { order_id: 'orders' },
  escrow_transactions: { event_id: 'events', order_id: 'orders', organizer_id: 'users' },
  payouts: { event_id: 'events', organizer_id: 'users' },
  email_queue: { user_id: 'users' },
  audit_logs: { user_id: 'users' },
  team_members: { user_id: 'users', event_id: 'events' },
  subscriptions: { user_id: 'users' },
  commission_reports: { generated_by: 'users' },
};

const SET_RETURNING_RPCS = new Set([
  'sum_escrow_by_status', 'sum_payouts_by_status', 'group_users_by_role',
  'group_events_by_category', 'group_escrow_by_status', 'top_organizers_by_revenue',
  'get_earnings_by_event',
]);
const UUID_COLUMNS = new Set(['id', 'user_id', 'event_id', 'order_id', 'organizer_id', 'payout_id']);
const JSONB_ARRAY_COLUMNS: Record<string, Set<string>> = {
  events: new Set(['images', 'ticket_types', 'audit_log']),
  orders: new Set(['tickets']),
  tickets: new Set(['qr_codes']),
};

function prepareValue(table: string, column: string, value: any): any {
  return Array.isArray(value) && JSONB_ARRAY_COLUMNS[table]?.has(column)
    ? JSON.stringify(value)
    : value;
}

function identifier(value: string): string {
  if (!/^[a-z_][a-z0-9_]*$/i.test(value)) throw new Error(`Invalid SQL identifier: ${value}`);
  return `"${value}"`;
}

function splitTopLevel(value: string): string[] {
  const output: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '(') depth++;
    else if (value[i] === ')') depth--;
    else if (value[i] === ',' && depth === 0) {
      output.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  const last = value.slice(start).trim();
  if (last) output.push(last);
  return output;
}

function parseSelection(table: string, selection = '*') {
  const columns: string[] = [];
  const relations: Array<{ alias: string; foreignKey: string; table: string; selection: string }> = [];
  let includeAllColumns = false;
  for (const part of splitTopLevel(selection)) {
    const relation = part.match(/^([a-z_][a-z0-9_]*):([a-z_][a-z0-9_]*)\((.*)\)$/i);
    if (relation) {
      const [, alias, foreignKey, childSelection] = relation;
      const childTable = RELATIONS[table]?.[foreignKey];
      if (!childTable) throw new Error(`Unsupported relation ${table}.${foreignKey}`);
      relations.push({ alias, foreignKey, table: childTable, selection: childSelection || '*' });
      continue;
    }
    if (part === '*') {
      // Keep parsing after `*` so selections like `*, event:event_id(...)`
      // hydrate their joined rows as well as the base row.
      includeAllColumns = true;
      continue;
    }
    const column = part.split(':').pop()!;
    columns.push(identifier(column));
  }
  return { columns: includeAllColumns || !columns.length ? '*' : columns.join(', '), relations };
}

function filterSql(key: string, value: any, params: any[]): string[] {
  const jsonText = key.match(/^([a-z_][a-z0-9_]*)->>([a-z_][a-z0-9_]*)$/i);
  const columnSql = jsonText
    ? `${identifier(jsonText[1])}->>'${jsonText[2]}'`
    : identifier(key);
  if (value === undefined || value === null) return [];

  if (typeof value === 'object' && !Array.isArray(value)) {
    const clauses: string[] = [];
    for (const [op, opValue] of Object.entries(value)) {
      if (opValue == null) continue;
      const operators: Record<string, string> = { $gte: '>=', $gt: '>', $lte: '<=', $lt: '<', $ne: '<>' };
      if (operators[op]) {
        params.push(opValue);
        clauses.push(`${columnSql} ${operators[op]} $${params.length}`);
      } else if (op === '$in' || op === '$nin') {
        if (!Array.isArray(opValue)) throw new Error(`${op} requires an array`);
        params.push(opValue);
        const cast = UUID_COLUMNS.has(key) ? '::uuid[]' : '';
        clauses.push(`${columnSql} ${op === '$nin' ? '<> ALL' : '= ANY'}($${params.length}${cast})`);
      } else {
        throw new Error(`Unsupported filter operator: ${op}`);
      }
    }
    return clauses;
  }
  if (Array.isArray(value)) {
    params.push(value);
    const cast = UUID_COLUMNS.has(key) ? '::uuid[]' : '';
    return [`${columnSql} = ANY($${params.length}${cast})`];
  }
  if (typeof value === 'string' && value.includes('%')) {
    params.push(value);
    return [`${columnSql} ILIKE $${params.length}`];
  }
  params.push(value);
  return [`${columnSql} = $${params.length}`];
}

async function hydrate(client: Pool | PoolClient, table: string, rows: any[], selection = '*'): Promise<any[]> {
  const { relations } = parseSelection(table, selection);
  if (!relations.length || !rows.length) return rows;
  for (const relation of relations) {
    const ids = [...new Set(rows.map(row => row[relation.foreignKey]).filter(Boolean))];
    const childSelection = relation.selection.trim() === '*' || /(?:^|,)\s*id\s*(?:,|$)/i.test(relation.selection)
      ? relation.selection
      : `id, ${relation.selection}`;
    const related = ids.length
      ? await db.find(relation.table, { id: ids }, { select: childSelection })
      : [];
    const byId = new Map(related.map((row: any) => [row.id, row]));
    for (const row of rows) row[relation.alias] = byId.get(row[relation.foreignKey]) || null;
  }
  return rows;
}

async function selectRows<T = any>(
  client: Pool | PoolClient,
  table: string,
  filters: Record<string, any> = {},
  options: FindOptions = {},
): Promise<T[]> {
  const { columns } = parseSelection(table, options.select || '*');
  const params: any[] = [];
  const clauses = Object.entries(filters).flatMap(([key, value]) => filterSql(key, value, params));
  let sql = `SELECT ${columns} FROM ${identifier(table)}`;
  if (clauses.length) sql += ` WHERE ${clauses.join(' AND ')}`;
  if (options.sort) {
    sql += ` ORDER BY ${identifier(options.sort.column)} ${options.sort.ascending ? 'ASC' : 'DESC'}`;
  }
  if (options.range) {
    const [start, end] = options.range;
    params.push(Math.max(0, end - start + 1));
    sql += ` LIMIT $${params.length}`;
    params.push(Math.max(0, start));
    sql += ` OFFSET $${params.length}`;
  }
  const result = await client.query(sql, params);
  return await hydrate(client, table, result.rows, options.select || '*') as T[];
}

export const db = {
  pool,

  async query<T extends QueryResultRow = any>(sql: string, params: any[] = []) {
    return pool.query<T>(sql, params);
  },

  async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async findById<T = any>(table: string, id: string, select = '*'): Promise<T | null> {
    const rows = await selectRows<T>(pool, table, { id }, { select, range: [0, 0] });
    return rows[0] ?? null;
  },

  async findOne<T = any>(table: string, filters: Record<string, any> = {}, select = '*'): Promise<T | null> {
    const rows = await selectRows<T>(pool, table, filters, { select, range: [0, 0] });
    return rows[0] ?? null;
  },

  find<T = any>(table: string, filters: Record<string, any> = {}, options: FindOptions = {}): Promise<T[]> {
    return selectRows<T>(pool, table, filters, options);
  },

  async count(table: string, filters: Record<string, any> = {}): Promise<number> {
    const params: any[] = [];
    const clauses = Object.entries(filters).flatMap(([key, value]) => filterSql(key, value, params));
    let sql = `SELECT COUNT(*)::bigint AS count FROM ${identifier(table)}`;
    if (clauses.length) sql += ` WHERE ${clauses.join(' AND ')}`;
    const result = await pool.query(sql, params);
    return Number(result.rows[0].count);
  },

  async create<T = any>(table: string, data: Record<string, any>, select = '*'): Promise<T | null> {
    const keys = Object.keys(data);
    const params = keys.map(key => prepareValue(table, key, data[key]));
    const columns = keys.map(identifier).join(', ');
    const values = keys.map((_, i) => `$${i + 1}`).join(', ');
    const { columns: selected } = parseSelection(table, select);
    const result = await pool.query(`INSERT INTO ${identifier(table)} (${columns}) VALUES (${values}) RETURNING ${selected}`, params);
    return (await hydrate(pool, table, result.rows, select))[0] ?? null;
  },

  async createMany<T = any>(table: string, data: Record<string, any>[], select = '*'): Promise<T[]> {
    const created: T[] = [];
    for (const row of data) {
      const value = await this.create<T>(table, row, select);
      if (value) created.push(value);
    }
    return created;
  },

  async update<T = any>(table: string, id: string, data: Record<string, any>, select = '*'): Promise<T | null> {
    const keys = Object.keys(data);
    if (!keys.length) return this.findById<T>(table, id, select);
    const params = keys.map(key => prepareValue(table, key, data[key]));
    params.push(id);
    const assignments = keys.map((key, index) => `${identifier(key)} = $${index + 1}`).join(', ');
    const { columns } = parseSelection(table, select);
    const result = await pool.query(`UPDATE ${identifier(table)} SET ${assignments}, updated_at = NOW() WHERE id = $${params.length} RETURNING ${columns}`, params);
    return (await hydrate(pool, table, result.rows, select))[0] ?? null;
  },

  async updateMany(table: string, filters: Record<string, any>, data: Record<string, any>): Promise<number> {
    const params = Object.keys(data).map(key => prepareValue(table, key, data[key]));
    const assignments = Object.keys(data).map((key, i) => `${identifier(key)} = $${i + 1}`).join(', ');
    const clauses = Object.entries(filters).flatMap(([key, value]) => filterSql(key, value, params));
    const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
    const result = await pool.query(`UPDATE ${identifier(table)} SET ${assignments}, updated_at = NOW()${where}`, params);
    return result.rowCount || 0;
  },

  async delete_<T = any>(table: string, id: string): Promise<boolean> {
    const result = await pool.query(`DELETE FROM ${identifier(table)} WHERE id = $1`, [id]);
    return (result.rowCount || 0) > 0;
  },

  async deleteMany(table: string, filters: Record<string, any>): Promise<number> {
    const params: any[] = [];
    const clauses = Object.entries(filters).flatMap(([key, value]) => filterSql(key, value, params));
    const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
    const result = await pool.query(`DELETE FROM ${identifier(table)}${where}`, params);
    return result.rowCount || 0;
  },

  async upsert<T = any>(table: string, data: Record<string, any>, select = '*'): Promise<T | null> {
    const keys = Object.keys(data);
    const params = keys.map(key => data[key]);
    const columns = keys.map(identifier).join(', ');
    const values = keys.map((_, i) => `$${i + 1}`).join(', ');
    const updates = keys.filter(key => key !== 'id').map(key => `${identifier(key)} = EXCLUDED.${identifier(key)}`).join(', ');
    const { columns: selected } = parseSelection(table, select);
    const conflict = data.id ? 'id' : keys[0];
    const result = await pool.query(
      `INSERT INTO ${identifier(table)} (${columns}) VALUES (${values}) ON CONFLICT (${identifier(conflict)}) DO ${updates ? `UPDATE SET ${updates}, updated_at = NOW()` : 'NOTHING'} RETURNING ${selected}`,
      params,
    );
    return (await hydrate(pool, table, result.rows, select))[0] ?? null;
  },

  async rpc<T = any>(fn: string, args: Record<string, any> = {}): Promise<T> {
    const allowed = new Set([
      'sum_escrow_by_status', 'sum_escrow_total', 'sum_payouts_by_status', 'sum_payouts_total',
      'sum_order_revenue', 'count_orders_by_status', 'group_users_by_role', 'group_events_by_category',
      'group_escrow_by_status', 'top_organizers_by_revenue', 'count_payouts_by_status',
      'sum_payouts_by_status_range', 'auto_complete_events', 'get_earnings_by_event',
    ]);
    if (!allowed.has(fn)) throw new Error(`Unsupported database function: ${fn}`);
    const keys = Object.keys(args);
    const params = keys.map(key => args[key]);
    const call = `${identifier(fn)}(${keys.map((_, i) => `$${i + 1}`).join(', ')})`;
    if (SET_RETURNING_RPCS.has(fn)) {
      const result = await pool.query(`SELECT * FROM ${call}`, params);
      return result.rows as T;
    }
    const result = await pool.query(`SELECT ${call} AS result`, params);
    return result.rows[0]?.result as T;
  },
};
