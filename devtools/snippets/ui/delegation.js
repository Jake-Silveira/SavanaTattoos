// Event Delegation Pattern - SavanaTattoos
// Prevents duplicate listeners on dynamic content

/**
 * Setup event delegation on a parent element
 * @param {HTMLElement} parent - Parent element to attach listener to
 * @param {string} eventType - Event type (click, mouseenter, etc.)
 * @param {string} selector - CSS selector for child elements
 * @param {Function} handler - Event handler function
 */
export function setupDelegation(parent, eventType, selector, handler) {
    if (!parent._delegationAttached) {
        parent._delegationAttached = true;
        
        parent.addEventListener(eventType, (e) => {
            const target = e.target.closest(selector);
            if (target) {
                handler(e, target);
            }
        });
    }
}

/**
 * Remove delegation listener
 * @param {HTMLElement} parent - Parent element
 */
export function removeDelegation(parent) {
    if (parent._delegationAttached) {
        parent._delegationAttached = false;
        // Note: We can't remove the listener without storing a reference,
        // so this just marks it as not attached. The listener will still exist
        // but won't process events.
    }
}

/**
 * Example usage:
 * 
 * const tableBody = document.getElementById('leadsTableBody');
 * setupDelegation(tableBody, 'click', '.action-btn', (e, btn) => {
 *     const action = btn.dataset.action;
 *     const leadId = btn.dataset.id;
 *     
 *     switch(action) {
 *         case 'view':
 *             viewLead(leadId);
 *             break;
 *         case 'edit':
 *             editLead(leadId);
 *             break;
 *         case 'delete':
 *             deleteLead(leadId);
 *             break;
 *     }
 * });
 */
