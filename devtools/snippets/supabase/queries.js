// Pre-built Queries - SavanaTattoos
// Common database queries used across the application

import { fetchRecords, fetchSingle, insert, update, deleteRecord } from './crud.js';

// ===== LEADS =====

/**
 * Fetch all active leads (exclude deleted)
 * @returns {Promise<Array>} Array of lead objects
 */
export async function getAllLeads() {
    return fetchRecords('leads', '*', { status: { $ne: 'deleted' } }, {
        sortColumn: 'created_at',
        sortOrder: 'desc'
    });
}

/**
 * Fetch leads with client info
 * @returns {Promise<Array>} Array of leads with client data
 */
export async function getLeadsWithClients() {
    return fetchRecords('leads', '*, clients(client_id, name, email)', {
        status: { $ne: 'deleted' }
    }, {
        sortColumn: 'created_at',
        sortOrder: 'desc'
    });
}

/**
 * Get lead by ID
 * @param {string} leadId - Lead UUID
 * @returns {Promise<object|null>}
 */
export async function getLeadById(leadId) {
    return fetchSingle('leads', { id: leadId }, '*');
}

/**
 * Update lead status
 * @param {string} leadId - Lead UUID
 * @param {string} newStatus - New status value
 * @param {string} notes - Admin notes
 * @returns {Promise<object|null>}
 */
export async function updateLeadStatus(leadId, newStatus, notes = null) {
    const updates = { status: newStatus };
    if (notes !== null) updates.notes = notes;
    
    return update('leads', updates, { id: leadId });
}

// ===== CLIENTS =====

/**
 * Fetch all clients with profiles
 * @returns {Promise<Array>} Array of clients with profile data
 */
export async function getAllClients() {
    return fetchRecords('clients', '*, client_profiles(*)', {}, {
        sortColumn: 'created_at',
        sortOrder: 'desc'
    });
}

/**
 * Create a new client
 * @param {object} clientData - Client information
 * @returns {Promise<object|null>}
 */
export async function createClient(clientData) {
    // Generate 6-digit client_id
    const clientId = Math.floor(100000 + Math.random() * 900000).toString();
    
    return insert('clients', {
        ...clientData,
        client_id: clientId
    });
}

/**
 * Get client by ID
 * @param {string} clientId - Client UUID
 * @returns {Promise<object|null>}
 */
export async function getClientById(clientId) {
    return fetchSingle('clients', { id: clientId }, '*, client_profiles(*)');
}

/**
 * Update client
 * @param {string} clientId - Client UUID
 * @param {object} updates - Fields to update
 * @returns {Promise<object|null>}
 */
export async function updateClient(clientId, updates) {
    return update('clients', updates, { id: clientId });
}

// ===== APPOINTMENTS =====

/**
 * Fetch appointments for a client
 * @param {string} clientRefId - Client UUID
 * @returns {Promise<Array>} Array of appointments
 */
export async function getClientAppointments(clientRefId) {
    return fetchRecords('appointments', '*', { client_ref_id: clientRefId }, {
        sortColumn: 'date',
        sortOrder: 'desc'
    });
}

/**
 * Create a new appointment
 * @param {object} appointmentData - Appointment details
 * @returns {Promise<object|null>}
 */
export async function createAppointment(appointmentData) {
    return insert('appointments', {
        ...appointmentData,
        status: 'confirmed',
        created_at: new Date().toISOString()
    });
}

/**
 * Cancel an appointment
 * @param {string} appointmentId - Appointment UUID
 * @returns {Promise<object|null>}
 */
export async function cancelAppointment(appointmentId) {
    return update('appointments', { status: 'cancelled' }, { id: appointmentId });
}

// ===== GALLERY =====

/**
 * Fetch all gallery items
 * @param {object} filters - Optional filters (category, is_featured)
 * @returns {Promise<Array>} Array of gallery items
 */
export async function getGalleryItems(filters = {}) {
    const queryFilters = { ...filters };
    // Remove null/undefined values
    Object.keys(queryFilters).forEach(key => {
        if (queryFilters[key] === null || queryFilters[key] === undefined) {
            delete queryFilters[key];
        }
    });
    
    return fetchRecords('gallery_items', '*', queryFilters, {
        sortColumn: 'created_at',
        sortOrder: 'desc'
    });
}

/**
 * Create gallery item
 * @param {object} itemData - Gallery item data
 * @returns {Promise<object|null>}
 */
export async function createGalleryItem(itemData) {
    return insert('gallery_items', itemData);
}

/**
 * Delete gallery item
 * @param {string} itemId - Gallery item UUID
 * @returns {Promise<object|null>}
 */
export async function deleteGalleryItem(itemId) {
    return deleteRecord('gallery_items', { id: itemId });
}

// ===== FLASH GALLERY =====

/**
 * Fetch all flash gallery items
 * @param {boolean} available - Filter by availability
 * @returns {Promise<Array>} Array of flash items
 */
export async function getFlashGallery(available = null) {
    const filters = {};
    if (available !== null) filters.available = available;
    
    return fetchRecords('flash_gallery', '*', filters, {
        sortColumn: 'created_at',
        sortOrder: 'desc'
    });
}

/**
 * Create flash gallery item
 * @param {object} itemData - Flash item data
 * @returns {Promise<object|null>}
 */
export async function createFlashItem(itemData) {
    return insert('flash_gallery', itemData);
}

// ===== REVIEWS =====

/**
 * Fetch all reviews
 * @param {boolean} verified - Filter by verification status
 * @returns {Promise<Array>} Array of reviews
 */
export async function getReviews(verified = null) {
    const filters = {};
    if (verified !== null) filters.verified = verified;
    
    return fetchRecords('reviews', '*', filters, {
        sortColumn: 'created_at',
        sortOrder: 'desc'
    });
}

/**
 * Create review
 * @param {object} reviewData - Review data
 * @returns {Promise<object|null>}
 */
export async function createReview(reviewData) {
    return insert('reviews', {
        ...reviewData,
        verified: false,
        created_at: new Date().toISOString()
    });
}

// ===== BLOCKED SLOTS =====

/**
 * Fetch blocked slots for a date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {Promise<Array>} Array of blocked slots
 */
export async function getBlockedSlots(date) {
    return fetchRecords('blocked_slots', '*', { date }, {});
}

/**
 * Block a time slot
 * @param {object} slotData - Slot data (date, time_slot, reason)
 * @returns {Promise<object|null>}
 */
export async function blockSlot(slotData) {
    return insert('blocked_slots', {
        ...slotData,
        created_at: new Date().toISOString()
    });
}

/**
 * Unblock a time slot
 * @param {string} slotId - Blocked slot UUID
 * @returns {Promise<object|null>}
 */
export async function unblockSlot(slotId) {
    return deleteRecord('blocked_slots', { id: slotId });
}
