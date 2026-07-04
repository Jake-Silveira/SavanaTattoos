// API Response Parsing - SavanaTattoos
// Parse Supabase and fetch API responses consistently

/**
 * Parse Supabase query result
 * @param {object} result - { data, error } from Supabase
 * @param {string} context - Context for error messages
 * @returns {object} { data, error, isEmpty }
 */
export function parseSupabaseResult(result, context = 'Query') {
    const { data, error } = result;
    
    if (error) {
        console.error(`${context} error:`, error.message);
        return { data: null, error, isEmpty: false };
    }
    
    // Check for empty results
    const isEmpty = !data || (Array.isArray(data) && data.length === 0);
    
    return { data, error: null, isEmpty };
}

/**
 * Parse fetch API response
 * @param {Response} response - Fetch response
 * @param {string} context - Context for error messages
 * @returns {Promise<object>} { data, error, status }
 */
export async function parseFetchResponse(response, context = 'Request') {
    if (!response.ok) {
        let errorData;
        try {
            errorData = await response.json();
        } catch (e) {
            errorData = { message: `HTTP ${response.status}` };
        }
        
        return {
            data: null,
            error: errorData,
            status: response.status
        };
    }
    
    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
        try {
            const data = await response.json();
            return { data, error: null, status: response.status };
        } catch (e) {
            return { data: null, error: { message: 'Invalid JSON response' }, status: response.status };
        }
    }
    
    // Non-JSON response
    return { data: null, error: null, status: response.status };
}

/**
 * Check if Supabase error is a "not found" error
 * @param {object} error - Supabase error object
 * @returns {boolean}
 */
export function isNotFoundError(error) {
    return error.message && error.message.includes('could not find');
}

/**
 * Check if Supabase error is a duplicate key error
 * @param {object} error - Supabase error object
 * @returns {boolean}
 */
export function isDuplicateError(error) {
    return error.message && error.message.includes('duplicate key');
}

/**
 * Check if Supabase error is a permission error
 * @param {object} error - Supabase error object
 * @returns {boolean}
 */
export function isPermissionError(error) {
    return error.message && (
        error.message.includes('JWT expired') ||
        error.message.includes('insufficient') ||
        error.message.includes('permission')
    );
}
