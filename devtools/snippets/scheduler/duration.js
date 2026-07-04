// Duration Calculation - SavanaTattoos
// Tattoo size to duration mapping

/**
 * DURATION_MAP - Tattoo size to duration in hours
 */
export const DURATION_MAP = {
    'XS': { min: 2, max: 4, label: 'Small (2-4 hrs)' },
    'Small': { min: 4, max: 6, label: 'Small Piece (4-6 hrs)' },
    'Medium': { min: 6, max: 10, label: 'Medium (6-10 hrs)' },
    'Large': { min: 10, max: 16, label: 'Large (10-16 hrs)' },
    'XL': { min: 16, max: 24, label: 'Extra Large (16-24 hrs)' },
    'XXL': { min: 24, max: 48, label: 'XXL (24+ hrs)' }
};

/**
 * Calculate duration range for a tattoo size
 * @param {string} size - Tattoo size category
 * @returns {object} { min: number, max: number, label: string }
 */
export function calculateDuration(size) {
    const duration = DURATION_MAP[size];
    if (!duration) {
        console.error(`Invalid tattoo size: ${size}`);
        return DURATION_MAP['Medium']; // Default to Medium
    }
    return duration;
}

/**
 * Get duration in hours for a tattoo size
 * @param {string} size - Tattoo size category
 * @returns {number} Duration in hours (average of min/max)
 */
export function getDurationHours(size) {
    const duration = calculateDuration(size);
    return Math.round((duration.min + duration.max) / 2);
}

/**
 * Get duration label for a tattoo size
 * @param {string} size - Tattoo size category
 * @returns {string} Duration label
 */
export function getDurationLabel(size) {
    const duration = calculateDuration(size);
    return duration.label;
}

/**
 * Validate tattoo size
 * @param {string} size - Tattoo size to validate
 * @returns {boolean}
 */
export function isValidTattooSize(size) {
    return Object.keys(DURATION_MAP).includes(size);
}

/**
 * Get all valid tattoo sizes
 * @returns {Array<string>} Array of valid size categories
 */
export function getValidSizes() {
    return Object.keys(DURATION_MAP);
}

/**
 * Calculate total appointment duration including setup and cleanup
 * @param {string} size - Tattoo size category
 * @param {number} setupTime - Setup time in minutes (default 30)
 * @param {number} cleanupTime - Cleanup time in minutes (default 30)
 * @returns {number} Total duration in hours
 */
export function calculateTotalDuration(size, setupTime = 30, cleanupTime = 30) {
    const tattooDuration = getDurationHours(size);
    const totalTime = tattooDuration + (setupTime + cleanupTime) / 60;
    return Math.ceil(totalTime);
}
