// Form field detector - Advanced field identification
const FormDetector = {
  // Detect all form fields on the page
  detectFields() {
    const fields = [];
    
    // Get all input elements
    const inputs = document.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
      // Skip hidden, submit, and button inputs
      if (input.type === 'hidden' || 
          input.type === 'submit' || 
          input.type === 'button' ||
          input.type === 'image' ||
          input.type === 'reset') {
        return;
      }
      
      // Skip if field is not visible
      if (!this.isVisible(input)) {
        return;
      }
      
      const fieldInfo = this.extractFieldInfo(input);
      fields.push(fieldInfo);
    });
    
    return fields;
  },

  // Check if element is visible
  isVisible(element) {
    if (!element) return false;
    
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && 
           style.visibility !== 'hidden' && 
           style.opacity !== '0' &&
           element.offsetParent !== null;
  },

  // Extract comprehensive field information
  extractFieldInfo(element) {
    const fieldInfo = {
      element: element,
      tagName: element.tagName.toLowerCase(),
      type: element.type || 'text',
      name: element.name || '',
      id: element.id || '',
      className: element.className || '',
      placeholder: element.placeholder || '',
      label: this.findLabel(element),
      value: element.value || '',
      required: element.required || element.hasAttribute('required'),
      autocomplete: element.autocomplete || '',
      ariaLabel: element.getAttribute('aria-label') || '',
      ariaLabelledBy: element.getAttribute('aria-labelledby') || '',
      dataAttributes: this.getDataAttributes(element)
    };
    
    return fieldInfo;
  },

  // Find associated label for input
  findLabel(element) {
    let labelText = '';
    
    // Method 1: Label with 'for' attribute
    if (element.id) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (label) {
        labelText = label.textContent.trim();
      }
    }
    
    // Method 2: Parent label
    if (!labelText) {
      const parentLabel = element.closest('label');
      if (parentLabel) {
        labelText = parentLabel.textContent.trim();
        // Remove the input's value from label text
        if (element.value) {
          labelText = labelText.replace(element.value, '').trim();
        }
      }
    }
    
    // Method 3: Previous sibling label
    if (!labelText) {
      let sibling = element.previousElementSibling;
      while (sibling) {
        if (sibling.tagName === 'LABEL') {
          labelText = sibling.textContent.trim();
          break;
        }
        sibling = sibling.previousElementSibling;
      }
    }
    
    // Method 4: aria-labelledby
    if (!labelText && element.getAttribute('aria-labelledby')) {
      const labelId = element.getAttribute('aria-labelledby');
      const labelElement = document.getElementById(labelId);
      if (labelElement) {
        labelText = labelElement.textContent.trim();
      }
    }
    
    // Method 5: Look for nearby text (within parent container)
    if (!labelText) {
      const parent = element.parentElement;
      if (parent) {
        const textNodes = this.getTextNodes(parent);
        if (textNodes.length > 0) {
          labelText = textNodes.join(' ').trim();
        }
      }
    }
    
    return labelText;
  },

  // Get all data-* attributes
  getDataAttributes(element) {
    const dataAttrs = {};
    Array.from(element.attributes).forEach(attr => {
      if (attr.name.startsWith('data-')) {
        dataAttrs[attr.name] = attr.value;
      }
    });
    return dataAttrs;
  },

  // Get text nodes from element
  getTextNodes(element) {
    const texts = [];
    const walk = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    let node;
    while (node = walk.nextNode()) {
      const text = node.textContent.trim();
      if (text && text.length > 0) {
        texts.push(text);
      }
    }
    
    return texts;
  },

  // Detect date input format
  detectDateFormat(field) {
    const placeholder = (field.placeholder || '').toLowerCase();
    const label = (field.label || '').toLowerCase();
    
    // Check for common date format patterns
    if (placeholder.match(/dd[\/\-\.]mm[\/\-\.]yyyy/) || 
        label.includes('dd/mm/yyyy')) {
      return 'DD/MM/YYYY';
    } else if (placeholder.match(/yyyy[\/\-\.]mm[\/\-\.]dd/) || 
               field.type === 'date') {
      return 'YYYY-MM-DD';
    } else if (placeholder.match(/mm[\/\-\.]dd[\/\-\.]yyyy/) || 
               label.includes('mm/dd/yyyy')) {
      return 'MM/DD/YYYY';
    }
    
    // Default to US format
    return 'MM/DD/YYYY';
  },

  // Check if field is a phone number field
  isPhoneField(field) {
    const indicators = [
      field.type === 'tel',
      /phone|mobile|cell|telephone/i.test(field.name + field.id + field.label),
      field.autocomplete === 'tel'
    ];
    return indicators.some(Boolean);
  },

  // Check if field is part of split phone (country code + number)
  isSplitPhoneField(fields) {
    const splitPhone = [];
    
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      const nextField = fields[i + 1];
      
      // Check for country code field
      if (field.tagName === 'select' && nextField && this.isPhoneField(nextField)) {
        const hasCountryOptions = this.hasCountryCodeOptions(field.element);
        if (hasCountryOptions) {
          splitPhone.push({
            countryCode: field,
            phone: nextField,
            index: i
          });
        }
      }
    }
    
    return splitPhone;
  },

  // Check if select has country code options
  hasCountryCodeOptions(selectElement) {
    const options = Array.from(selectElement.options);
    const hasPlus = options.some(opt => opt.value.includes('+'));
    const hasCountryCode = options.some(opt => 
      /^\+?\d{1,4}$/.test(opt.value) || opt.textContent.includes('+')
    );
    return hasPlus || hasCountryCode;
  },

  // Detect dropdown dependencies (country -> state -> city)
  detectDependentDropdowns(fields) {
    const dropdowns = fields.filter(f => f.tagName === 'select');
    const dependencies = [];
    
    for (let i = 0; i < dropdowns.length - 1; i++) {
      const current = dropdowns[i];
      const next = dropdowns[i + 1];
      
      // Check if country -> state relationship
      if (this.isCountryField(current) && this.isStateField(next)) {
        dependencies.push({
          parent: current,
          child: next,
          type: 'country-state'
        });
      }
    }
    
    return dependencies;
  },

  // Check if field is country selector
  isCountryField(field) {
    const text = (field.name + field.id + field.label).toLowerCase();
    return /country|nation/.test(text);
  },

  // Check if field is state selector
  isStateField(field) {
    const text = (field.name + field.id + field.label).toLowerCase();
    return /state|province|region/.test(text);
  },

  // Wait for dynamic content to load
  async waitForDynamicContent(timeout = 3000) {
    return new Promise((resolve) => {
      let lastCount = document.querySelectorAll('input, textarea, select').length;
      let stableCount = 0;
      
      const interval = setInterval(() => {
        const currentCount = document.querySelectorAll('input, textarea, select').length;
        
        if (currentCount === lastCount) {
          stableCount++;
          if (stableCount >= 3) { // Stable for 3 checks (600ms)
            clearInterval(interval);
            resolve();
          }
        } else {
          stableCount = 0;
          lastCount = currentCount;
        }
      }, 200);
      
      // Timeout fallback
      setTimeout(() => {
        clearInterval(interval);
        resolve();
      }, timeout);
    });
  },

  // Detect multi-step forms
  detectMultiStepForm() {
    const indicators = [
      document.querySelector('[role="progressbar"]'),
      document.querySelector('.step-indicator'),
      document.querySelector('.wizard'),
      document.querySelectorAll('button').length > 0 && 
        Array.from(document.querySelectorAll('button')).some(b => 
          /next|continue|step/i.test(b.textContent)
        )
    ];
    
    return indicators.some(Boolean);
  },

  // Find submit button
  findSubmitButton() {
    // Look for submit input
    let submit = document.querySelector('input[type="submit"]');
    if (submit) return submit;
    
    // Look for button with type submit
    submit = document.querySelector('button[type="submit"]');
    if (submit) return submit;
    
    // Look for buttons with submit-like text
    const buttons = document.querySelectorAll('button');
    for (const button of buttons) {
      const text = button.textContent.toLowerCase();
      if (/submit|send|apply|save/i.test(text)) {
        return button;
      }
    }
    
    return null;
  },

  // Check if element is inside a form
  isInForm(element) {
    return element.closest('form') !== null;
  },

  // Group fields by form
  groupFieldsByForm(fields) {
    const formGroups = new Map();
    
    fields.forEach(field => {
      const form = field.element.closest('form');
      const formKey = form ? form.id || form.name || 'default-form' : 'no-form';
      
      if (!formGroups.has(formKey)) {
        formGroups.set(formKey, []);
      }
      formGroups.get(formKey).push(field);
    });
    
    return formGroups;
  }
};

// Make available globally
if (typeof window !== 'undefined') {
  window.FormDetector = FormDetector;
}
