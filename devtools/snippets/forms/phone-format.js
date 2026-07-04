// Phone Number Formatting - SavanaTattoos
// US phone number formatting utility

/**
 * Format phone number to US format: (555) 123-4567
 * @param {string} raw - Raw phone input
 * @returns {string} Formatted phone number
 */
export function formatPhone(raw) {
    // Remove all non-numeric characters
    const digits = raw.replace(/\D/g, '');
    
    // Add country code if missing
    let number = digits;
    if (digits.length === 10) {
        number = '1' + digits;
    }
    
    // Format: (555) 123-4567
    if (number.length === 11) {
        return `(${number.slice(1, 4)}) ${number.slice(4, 7)}-${number.slice(7)}`;
    }
    
    return raw; // Return original if can't format
}

/**
 * Validate and format phone number
 * @param {string} raw - Raw phone input
 * @returns {object} { formatted: string, valid: boolean }
 */
export function validateAndFormatPhone(raw) {
    const digits = raw.replace(/\D/g, '');
    
    // Must be 10 or 11 digits
    if (digits.length !== 10 && digits.length !== 11) {
        return { formatted: raw, valid: false };
    }
    
    // Add country code if 10 digits
    let number = digits;
    if (digits.length === 10) {
        number = '1' + digits;
    }
    
    const formatted = `(${number.slice(1, 4)}) ${number.slice(4, 7)}-${number.slice(7)}`;
    
    return { formatted, valid: true };
}

/**
 * Strip formatting from phone number
 * @param {string} formatted - Formatted phone number
 * @returns {string} Raw digits only
 */
export function stripPhoneFormatting(formatted) {
    return formatted.replace(/\D/g, '');
}

/**
 * Input event handler for phone formatting
 * @param {Event} e - Input event
 */
export function handlePhoneInput(e) {
    const input = e.target;
    const raw = input.value.replace(/\D/g, '');
    
    if (raw.length > 10) {
        input.value = formatPhone(raw.slice(0, 10));
    } else {
        input.value = formatPhone(raw);
    }
}
