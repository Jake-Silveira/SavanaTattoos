// Modal System - SavanaTattoos
// Consistent modal lifecycle management

/**
 * Open a modal
 * @param {string} modalId - Modal element ID
 * @param {object} data - Optional data to populate the modal
 */
export function openModal(modalId, data = null) {
    const modal = document.getElementById(modalId);
    if (!modal) {
        console.error(`Modal not found: ${modalId}`);
        return;
    }
    
    // Populate data if provided
    if (data) {
        Object.keys(data).forEach(key => {
            const el = modal.querySelector(`[data-field="${key}"]`);
            if (el) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.value = data[key];
                } else {
                    el.textContent = data[key];
                }
            }
        });
    }
    
    modal.style.display = 'flex';
    modal.focus();
}

/**
 * Close a modal
 * @param {string} modalId - Modal element ID
 */
export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Close all modals
 */
export function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

/**
 * Setup modal event listeners
 * @param {string} modalId - Modal element ID
 * @param {object} handlers - Event handlers
 * @param {Function} handlers.onOpen - Called when modal opens
 * @param {Function} handlers.onClose - Called when modal closes
 * @param {Function} handlers.onSubmit - Called when form submits
 */
export function setupModal(modalId, handlers = {}) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    // Click outside to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modalId);
            if (handlers.onClose) handlers.onClose();
        }
    });
    
    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            closeModal(modalId);
            if (handlers.onClose) handlers.onClose();
        }
    });
    
    // Form submission
    const form = modal.querySelector('form');
    if (form && handlers.onSubmit) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            try {
                await handlers.onSubmit(data);
                closeModal(modalId);
            } catch (error) {
                console.error('Modal submit error:', error);
            }
        });
    }
}

/**
 * Confirm dialog
 * @param {string} message - Confirmation message
 * @returns {Promise<boolean>} User's choice
 */
export async function showConfirm(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirmModal');
        const messageEl = document.getElementById('confirmMessage');
        const okBtn = document.getElementById('confirmOkBtn');
        const cancelBtn = document.getElementById('confirmCancelBtn');
        
        if (!modal || !messageEl) {
            resolve(false);
            return;
        }
        
        messageEl.textContent = message;
        modal.style.display = 'flex';
        okBtn.focus();
        
        function cleanup() {
            modal.style.display = 'none';
            okBtn.onclick = null;
            cancelBtn.onclick = null;
            modal.onclick = null;
            document.removeEventListener('keydown', confirmKeyHandler);
        }
        
        okBtn.onclick = () => {
            cleanup();
            resolve(true);
        };
        
        cancelBtn.onclick = () => {
            cleanup();
            resolve(false);
        };
        
        modal.onclick = (e) => {
            if (e.target === modal) {
                cleanup();
                resolve(false);
            }
        };
        
        function confirmKeyHandler(e) {
            if (e.key === 'Escape') {
                cleanup();
                resolve(false);
                return;
            }
            if (e.key === 'Enter') {
                cleanup();
                resolve(true);
                return;
            }
        }
    });
}
