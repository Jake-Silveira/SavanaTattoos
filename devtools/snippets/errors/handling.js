// Error Handling - SavanaTattoos
// Consistent error handling with toast notifications

import { showError, showInfo } from '../ui/toast.js';

/**
 * Handle API error with toast notification
 * @param {object} error - Error object from Supabase or fetch
 * @param {string} context - Context for the error message
 */
export function handleApiError(error, context = 'Operation') {
    console.error(`${context} error:`, error);
    
    let message = `${context} failed. Please try again.`;
    
    if (error.message) {
        if (error.message.includes('JWT expired')) {
            message = 'Session expired. Please log in again.';
        } else if (error.message.includes('duplicate key')) {
            message = 'This record already exists.';
        } else if (error.message.includes('violates foreign key')) {
            message = 'Invalid reference. Please check the data.';
        } else if (error.message.includes('insufficient')) {
            message = 'You don't have permission to perform this action.';
        } else {
            message = `${context} failed: ${error.message}`;
        }
    }
    
    showError(message);
    
    return { error, message };
}

/**
 * Handle fetch error
 * @param {Response} response - Fetch response
 * @param {string} context - Context for the error message
 */
export async function handleFetchError(response, context = 'Request') {
    let errorData;
    try {
        errorData = await response.json();
    } catch (e) {
        errorData = {};
    }
    
    const message = errorData.error || errorData.message || `${context} failed (${response.status})`;
    showError(message);
    
    return { error: { message }, status: response.status };
}

/**
 * Wrap async operation with error handling
 * @param {Function} fn - Async function to execute
 * @param {string} context - Context for error messages
 * @returns {Promise<any>}
 */
export async function withErrorHandling(fn, context = 'Operation') {
    try {
        const result = await fn();
        return { data: result, error: null };
    } catch (error) {
        return handleApiError(error, context);
    }
}

/**
 * Show loading state
 * @param {HTMLElement} element - Element to show/hide
 * @param {boolean} show - Whether to show or hide
 */
export function setLoading(element, show) {
    if (show) {
        element.classList.add('loading');
        element.disabled = true;
    } else {
        element.classList.remove('loading');
        element.disabled = false;
    }
}

/**
 * Show error state on form
 * @param {HTMLElement} input - Input element
 * @param {string} message - Error message
 */
export function showFieldError(input, message) {
    const errorEl = input.parentElement.querySelector('.field-error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
    input.classList.add('error');
}

/**
 * Clear field error state
 * @param {HTMLElement} input - Input element
 */
export function clearFieldError(input) {
    const errorEl = input.parentElement.querySelector('.field-error');
    if (errorEl) {
        errorEl.style.display = 'none';
    }
    input.classList.remove('error');
}
