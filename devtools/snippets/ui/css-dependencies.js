// CSS Dependency Visualizer - SavanaTattoos
// Maps CSS classes to elements and JS event handlers

/**
 * Visualize CSS class dependencies
 * @param {string} className - CSS class to find dependencies for
 * @returns {object} { elements: Array, eventHandlers: Array, relatedClasses: Array }
 */
export function visualizeCSSClass(className) {
    const elements = document.querySelectorAll(`.${className}`);
    
    const result = {
        elements: [],
        eventHandlers: [],
        relatedClasses: [],
        styles: []
    };
    
    elements.forEach((el, index) => {
        result.elements.push({
            tag: el.tagName,
            id: el.id,
            classes: [...el.classList],
            text: el.textContent?.substring(0, 50),
            dataAttrs: Object.fromEntries(
                Array.from(el.attributes)
                    .filter(attr => attr.name.startsWith('data-'))
                    .map(attr => [attr.name, attr.value])
            )
        });
    });
    
    // Find related classes (siblings of elements)
    const parents = new Set();
    elements.forEach(el => {
        let parent = el.parentElement;
        for (let i = 0; i < 3 && parent; i++) {
            parents.add(parent);
            parent = parent.parentElement;
        }
    });
    
    parents.forEach(parent => {
        if (parent.classList.length > 0) {
            result.relatedClasses.push(...parent.classList);
        }
    });
    
    // Find CSS rules for this class
    const sheets = document.styleSheets;
    for (let sheet of sheets) {
        try {
            const rules = sheet.cssRules || sheet.rules;
            for (let rule of rules) {
                if (rule.selectorText === `.${className}`) {
                    result.styles.push(rule.cssText);
                }
            }
        } catch (e) {
            // Cross-origin stylesheet, skip
        }
    }
    
    return result;
}

/**
 * Find all event listeners on an element (limited to common events)
 * @param {HTMLElement} element - Element to check
 * @returns {Array<{event: string, handler: string}>}
 */
export function findEventListeners(element) {
    const events = ['click', 'mouseenter', 'mouseleave', 'focus', 'blur', 'submit', 'change', 'input', 'keydown', 'keyup'];
    const listeners = [];
    
    for (const event of events) {
        if (element[`on${event}`]) {
            listeners.push({
                event,
                handler: typeof element[`on${event}`] === 'function' ? 
                    element[`on${event}`].toString().substring(0, 100) : 'inline'
            });
        }
    }
    
    // Check for data attributes that suggest event handlers
    const dataAttrs = element.attributes;
    for (let i = 0; i < dataAttrs.length; i++) {
        const attr = dataAttrs[i];
        if (attr.name.startsWith('data-') && attr.name.includes('action')) {
            listeners.push({
                event: 'custom',
                handler: `data-action="${attr.value}"`
            });
        }
    }
    
    return listeners;
}

/**
 * Map CSS class to JavaScript function
 * @param {string} className - CSS class name
 * @returns {object} { function: string, file: string, line: number }
 */
export function mapCSSClassToJS(className) {
    return {
        function: `// Search for .${className} in admin.js`,
        file: 'admin.js',
        line: 0,
        suggestion: `Look for document.querySelectorAll('.${className}') or .${className} in event delegation`
    };
}

/**
 * Generate dependency report for a page
 * @param {HTMLElement} rootElement - Root element to scan
 * @returns {object} Complete dependency map
 */
export function generateDependencyReport(rootElement = document.body) {
    const classes = new Set();
    const elements = rootElement.querySelectorAll('[class]');
    
    elements.forEach(el => {
        el.classList.forEach(cls => classes.add(cls));
    });
    
    const report = {
        totalClasses: classes.size,
        classes: [...classes].sort(),
        byType: {
            layout: [],
            component: [],
            state: [],
            utility: []
        }
    };
    
    // Categorize classes
    classes.forEach(cls => {
        if (cls.includes('container') || cls.includes('grid') || cls.includes('flex')) {
            report.byType.layout.push(cls);
        } else if (cls.includes('btn') || cls.includes('card') || cls.includes('modal')) {
            report.byType.component.push(cls);
        } else if (cls.includes('active') || cls.includes('hidden') || cls.includes('error')) {
            report.byType.state.push(cls);
        } else {
            report.byType.utility.push(cls);
        }
    });
    
    return report;
}

/**
 * Find all modals on the page
 * @returns {Array<object>} Array of modal info
 */
export function findAllModals() {
    const modals = document.querySelectorAll('.modal');
    
    return Array.from(modals).map(modal => {
        const backdrop = modal.querySelector('.modal-backdrop');
        const content = modal.querySelector('.modal-content');
        const header = modal.querySelector('.modal-header');
        const footer = modal.querySelector('.modal-footer');
        
        return {
            id: modal.id,
            hasBackdrop: !!backdrop,
            hasContent: !!content,
            hasHeader: !!header,
            hasFooter: !!footer,
            buttons: modal.querySelectorAll('button').length,
            forms: modal.querySelectorAll('form').length,
            visible: modal.style.display !== 'none'
        };
    });
}
