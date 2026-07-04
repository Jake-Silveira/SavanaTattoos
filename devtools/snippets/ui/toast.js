// Toast Notification System - SavanaTattoos
// Types: success, error, info, warning

/**
 * Show a toast notification
 * @param {string} message - Toast message
 * @param {string} type - Toast type (success, error, info, warning)
 */
export function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) {
        // Create container if it doesn't exist
        const div = document.createElement('div');
        div.id = 'toastContainer';
        document.body.appendChild(div);
    }
    
    const containerEl = document.getElementById('toastContainer');
    
    // Limit toasts to 5
    const toasts = containerEl.querySelectorAll('.toast');
    if (toasts.length >= 5) {
        toasts[0].classList.add('toast-exit');
        setTimeout(() => {
            if (toasts[0].parentNode) toasts[0].remove();
        }, 300);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    containerEl.appendChild(toast);
    
    // Auto-remove after 3.5 seconds
    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 300);
    }, 3500);
}

/**
 * Show success toast
 */
export function showSuccess(message) {
    showToast(message, 'success');
}

/**
 * Show error toast
 */
export function showError(message) {
    showToast(message, 'error');
}

/**
 * Show info toast
 */
export function showInfo(message) {
    showToast(message, 'info');
}

/**
 * Show warning toast
 */
export function showWarning(message) {
    showToast(message, 'warning');
}
