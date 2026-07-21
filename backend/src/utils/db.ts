import { getSupabase } from '../config/supabase';

interface FindOptions {
  sort?: { column: string; ascending?: boolean };
  range?: [number, number];
  select?: string;
}

const sb = (): any => getSupabase();

function handleData(r: any): any {
  if (r.error) throw r.error;
  return r.data ?? null;
}

function handleDataArray(r: any): any[] {
  if (r.error) throw r.error;
  return r.data || [];
}

function applyFilters(query: any, filters: Record<string, any>): any {
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null) continue;

    if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
      if (value.$gte != null) query = query.gte(key, value.$gte);
      if (value.$gt != null) query = query.gt(key, value.$gt);
      if (value.$lte != null) query = query.lte(key, value.$lte);
      if (value.$lt != null) query = query.lt(key, value.$lt);
      if (value.$ne != null) query = query.neq(key, value.$ne);
      if (value.$in != null) query = query.in(key, value.$in);
      if (value.$nin != null) query = query.not(key, 'in', `(${value.$nin.join(',')})`);
    } else if (Array.isArray(value)) {
      query = query.in(key, value);
    } else if (typeof value === 'string' && value.includes('%')) {
      query = query.like(key, value);
    } else {
      query = query.eq(key, value);
    }
  }
  return query;
}

export const db = {
  async findById<T = any>(table: string, id: string, select: string = '*'): Promise<T | null> {
    const r = await sb().from(table).select(select).eq('id', id).single();
    return handleData(r);
  },

  async findOne<T = any>(table: string, filters: Record<string, any> = {}, select: string = '*'): Promise<T | null> {
    let query = sb().from(table).select(select);
    query = applyFilters(query, filters);
    const r = await query.maybeSingle();
    return handleData(r);
  },

  async find<T = any>(table: string, filters: Record<string, any> = {}, options: FindOptions = {}): Promise<T[]> {
    let query = sb().from(table).select(options.select || '*');
    query = applyFilters(query, filters);

    if (options.sort) {
      query = query.order(options.sort.column, { ascending: options.sort.ascending ?? false });
    }
    if (options.range) {
      query = query.range(options.range[0], options.range[1]);
    }

    const r = await query;
    return handleDataArray(r);
  },

  async count(table: string, filters: Record<string, any> = {}): Promise<number> {
    let query = sb().from(table).select('*', { count: 'exact', head: true });
    query = applyFilters(query, filters);
    const r = await query;
    if (r.error) throw r.error;
    return r.count ?? 0;
  },

  async create<T = any>(table: string, data: any, select: string = '*'): Promise<T | null> {
    const r = await sb().from(table).insert(data).select(select).single();
    return handleData(r);
  },

  async createMany<T = any>(table: string, data: any[], select: string = '*'): Promise<T[]> {
    const r = await sb().from(table).insert(data).select(select);
    return handleDataArray(r);
  },

  async update<T = any>(table: string, id: string, data: any, select: string = '*'): Promise<T | null> {
    const r = await sb().from(table).update(data).eq('id', id).select(select).single();
    return handleData(r);
  },

  async updateMany(table: string, filters: Record<string, any>, data: any): Promise<number> {
    let query = sb().from(table).update(data);
    query = applyFilters(query, filters);
    const r = await query;
    if (r.error) throw r.error;
    return (r.data || []).length;
  },

  async delete_<T = any>(table: string, id: string): Promise<boolean> {
    const r = await sb().from(table).delete().eq('id', id);
    if (r.error) throw r.error;
    return true;
  },

  async deleteMany(table: string, filters: Record<string, any>): Promise<number> {
    let query = sb().from(table).delete();
    query = applyFilters(query, filters);
    const r = await query;
    if (r.error) throw r.error;
    return (r.data || []).length;
  },

  async upsert<T = any>(table: string, data: any, select: string = '*'): Promise<T | null> {
    const r = await sb().from(table).upsert(data).select(select).single();
    return handleData(r);
  },

  async rpc<T = any>(fn: string, params?: any): Promise<T> {
    const r = await sb().rpc(fn, params);
    if (r.error) throw r.error;
    return r.data as T;
  },

  raw(table: string): any {
    return sb().from(table);
  },
};
