// Form Validation Utilities - SavanaTattoos

/**
 * Validate required fields
 * @param {object} formData - Form data object
 * @param {Array<string>} requiredFields - Array of field names
 * @returns {object} { isValid: boolean, errors: Array<string> }
 */
export function validateRequired(formData, requiredFields) {
    const errors = [];
    
    for (const field of requiredFields) {
        const value = formData[field];
        if (!value || value.trim() === '') {
            errors.push(`${field} is required`);
        }
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone number (US format)
 * @param {string} phone - Phone number to validate
 * @returns {boolean}
 */
export function isValidPhone(phone) {
    const phoneRegex = /^\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Validate tattoo size category
 * @param {string} size - Tattoo size (XS, Small, Medium, Large, XL, XXL)
 * @returns {boolean}
 */
export function isValidTattooSize(size) {
    const validSizes = ['XS', 'Small', 'Medium', 'Large', 'XL', 'XXL'];
    return validSizes.includes(size);
}

/**
 * Validate form with multiple rules
 * @param {object} formData - Form data object
 * @param {Array<object>} rules - Array of validation rules
 * @returns {object} { isValid: boolean, errors: Array<string> }
 */
export function validateForm(formData, rules) {
    const errors = [];
    
    for (const rule of rules) {
        const { field, type, message } = rule;
        const value = formData[field];
        
        switch (type) {
            case 'required':
                if (!value || value.trim() === '') {
                    errors.push(message || `${field} is required`);
                }
                break;
            case 'email':
                if (value && !isValidEmail(value)) {
                    errors.push(message || `${field} must be a valid email`);
                }
                break;
            case 'phone':
                if (value && !isValidPhone(value)) {
                    errors.push(message || `${field} must be a valid phone number`);
                }
                break;
            case 'minLength':
                if (value && value.length < rule.minLength) {
                    errors.push(message || `${field} must be at least ${rule.minLength} characters`);
                }
                break;
            case 'maxLength':
                if (value && value.length > rule.maxLength) {
                    errors.push(message || `${field} must be at most ${rule.maxLength} characters`);
                }
                break;
        }
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Get form data from FormData object
 * @param {FormData} formData - FormData object
 * @returns {object} Plain object with form values
 */
export function getFormData(formData) {
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });
    return data;
}
