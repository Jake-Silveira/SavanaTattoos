// Supabase CRUD Helpers - SavanaTattoos
// Usage: import { supabase } from './utils.js';
// Then use these helpers for consistent CRUD operations

/**
 * Insert a record with error handling
 * @param {string} table - Table name
 * @param {object} data - Record data
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export async function insert(table, data) {
    const { data, error } = await supabase.from(table).insert(data).select().single();
    if (error) {
        console.error(`Insert error on ${table}:`, error.message);
        return { data: null, error };
    }
    return { data, error: null };
}

/**
 * Update a record with error handling
 * @param {string} table - Table name
 * @param {object} updates - Fields to update
 * @param {object} filters - WHERE clause filters
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export async function update(table, updates, filters) {
    const { data, error } = await supabase
        .from(table)
        .update({ ...updates, updated_at: new Date().toISOString() })
        .match(filters)
        .select()
        .single();
    
    if (error) {
        console.error(`Update error on ${table}:`, error.message);
        return { data: null, error };
    }
    return { data, error: null };
}

/**
 * Delete a record with soft-delete support
 * @param {string} table - Table name
 * @param {object} filters - WHERE clause filters
 * @param {boolean} softDelete - If true, set status='deleted' instead of deleting
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export async function deleteRecord(table, filters, softDelete = false) {
    let result;
    
    if (softDelete && table === 'leads') {
        // Soft delete for leads
        result = await update(table, { status: 'deleted' }, filters);
    } else {
        const { data, error } = await supabase
            .from(table)
            .delete()
            .match(filters);
        
        if (error) {
            console.error(`Delete error on ${table}:`, error.message);
            return { data: null, error };
        }
        result = { data, error: null };
    }
    
    return result;
}

/**
 * Fetch records with error handling
 * @param {string} table - Table name
 * @param {object} select - Select clause (columns or relationships)
 * @param {object} filters - WHERE clause filters
 * @param {object} options - Sort, limit, etc.
 * @returns {Promise<{data: array|null, error: object|null}>}
 */
export async function fetchRecords(table, select = '*', filters = {}, options = {}) {
    let query = supabase.from(table).select(select);
    
    // Apply filters
    for (const [key, value] of Object.entries(filters)) {
        if (value !== null && value !== undefined) {
            query = query.eq(key, value);
        }
    }
    
    // Apply sorting
    if (options.sortColumn && options.sortOrder) {
        query = query.order(options.sortColumn, { ascending: options.sortOrder === 'asc' });
    }
    
    // Apply limit
    if (options.limit) {
        query = query.limit(options.limit);
    }
    
    const { data, error } = await query;
    
    if (error) {
        console.error(`Fetch error on ${table}:`, error.message);
        return { data: null, error };
    }
    
    return { data, error: null };
}

/**
 * Fetch single record with error handling
 * @param {string} table - Table name
 * @param {object} filters - WHERE clause filters
 * @param {string} select - Select clause
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export async function fetchSingle(table, filters, select = '*') {
    const { data, error } = await supabase
        .from(table)
        .select(select)
        .match(filters)
        .single();
    
    if (error) {
        console.error(`Fetch single error on ${table}:`, error.message);
        return { data: null, error };
    }
    
    return { data, error: null };
}
