// Time Utilities - SavanaTattoos
// Time slot generation, availability checking

/**
 * Generate time slots for a given date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @param {Function} durationMap - DURATION_MAP function
 * @param {Array} blockedSlots - Array of blocked slot objects
 * @param {Array} existingAppointments - Array of existing appointments
 * @returns {Array<string>} Array of available time slot strings
 */
export function generateTimeSlots(date, durationMap, blockedSlots = [], existingAppointments = []) {
    const slots = [];
    const startTime = 9 * 60; // 9:00 AM in minutes
    const endTime = 19 * 60; // 7:00 PM in minutes (last slot start)
    const slotDuration = 60; // 1 hour slots
    
    for (let time = startTime; time <= endTime; time += slotDuration) {
        const hour = Math.floor(time / 60);
        const minute = time % 60;
        const timeSlot = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        
        // Check if slot is blocked
        const isBlocked = blockedSlots.some(blocked => 
            blocked.date === date && blocked.time_slot === timeSlot
        );
        
        // Check if slot conflicts with existing appointments
        const hasConflict = existingAppointments.some(appt => {
            if (appt.date !== date) return false;
            
            const apptStart = parseTime(appt.time_slot);
            const apptEnd = apptStart + appt.duration * 60;
            const slotStart = time;
            const slotEnd = time + slotDuration;
            
            // Check for overlap
            return slotStart < apptEnd && slotEnd > apptStart;
        });
        
        if (!isBlocked && !hasConflict) {
            slots.push(timeSlot);
        }
    }
    
    return slots;
}

/**
 * Parse time string to minutes
 * @param {string} timeStr - Time string (HH:MM)
 * @returns {number} Minutes from midnight
 */
export function parseTime(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

/**
 * Format minutes to time string
 * @param {number} minutes - Minutes from midnight
 * @returns {string} Time string (HH:MM)
 */
export function minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Get start of day for a date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {Date} Date object at midnight
 */
export function startOfDay(date) {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day);
}

/**
 * Get end of day for a date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {Date} Date object at 23:59:59
 */
export function endOfDay(date) {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day, 23, 59, 59);
}

/**
 * Check if a date is a valid business day
 * @param {Date} date - Date to check
 * @returns {boolean} True if it's a business day (Tue-Sat)
 */
export function isBusinessDay(date) {
    const day = date.getDay();
    // 0 = Sunday, 1 = Monday, 2 = Tuesday, ..., 6 = Saturday
    return day >= 2 && day <= 6;
}

/**
 * Get next business day
 * @param {Date} date - Starting date
 * @returns {Date} Next business day
 */
export function nextBusinessDay(date) {
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    
    while (!isBusinessDay(next)) {
        next.setDate(next.getDate() + 1);
    }
    
    return next;
}
