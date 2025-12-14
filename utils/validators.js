// Data validation utilities
const Validators = {
  // Validate email format
  isValidEmail(email) {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validate phone number
  isValidPhone(phone) {
    if (!phone) return false;
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    // Check if it has between 10-15 digits
    return cleaned.length >= 10 && cleaned.length <= 15;
  },

  // Validate URL
  isValidURL(url) {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  // Validate date
  isValidDate(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  },

  // Validate year
  isValidYear(year) {
    if (!year) return false;
    const yearNum = parseInt(year);
    const currentYear = new Date().getFullYear();
    return yearNum >= 1900 && yearNum <= currentYear + 10;
  },

  // Validate required fields
  validateRequiredFields(data) {
    const required = ['firstName', 'lastName', 'email'];
    const errors = [];

    required.forEach(field => {
      if (!data[field] || data[field].trim() === '') {
        errors.push(`${field} is required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  },

  // Validate all user data
  validateUserData(data) {
    const errors = [];

    // Required fields
    if (!data.firstName || data.firstName.trim() === '') {
      errors.push('First name is required');
    }
    if (!data.lastName || data.lastName.trim() === '') {
      errors.push('Last name is required');
    }
    if (!data.email || data.email.trim() === '') {
      errors.push('Email is required');
    } else if (!this.isValidEmail(data.email)) {
      errors.push('Invalid email format');
    }

    // Optional but validated fields
    if (data.phone && !this.isValidPhone(data.phone)) {
      errors.push('Invalid phone number format');
    }
    if (data.linkedin && !this.isValidURL(data.linkedin)) {
      errors.push('Invalid LinkedIn URL');
    }
    if (data.github && !this.isValidURL(data.github)) {
      errors.push('Invalid GitHub URL');
    }
    if (data.portfolio && !this.isValidURL(data.portfolio)) {
      errors.push('Invalid portfolio URL');
    }
    if (data.resumeUrl && !this.isValidURL(data.resumeUrl)) {
      errors.push('Invalid resume URL');
    }
    if (data.dateOfBirth && !this.isValidDate(data.dateOfBirth)) {
      errors.push('Invalid date of birth');
    }
    if (data.graduationYear && !this.isValidYear(data.graduationYear)) {
      errors.push('Invalid graduation year');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  },

  // Sanitize input (remove potentially harmful characters)
  sanitizeInput(input) {
    if (!input) return '';
    // Remove script tags and other potentially harmful content
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .trim();
  },

  // Sanitize all user data
  sanitizeUserData(data) {
    const sanitized = {};
    for (const key in data) {
      if (typeof data[key] === 'string') {
        sanitized[key] = this.sanitizeInput(data[key]);
      } else {
        sanitized[key] = data[key];
      }
    }
    return sanitized;
  },

  // Format phone number for display
  formatPhoneDisplay(phone, countryCode) {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    
    // Format based on length
    if (cleaned.length === 10) {
      return `${countryCode || ''} (${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6)}`;
    }
    return `${countryCode || ''} ${phone}`;
  },

  // Check if data is complete
  isDataComplete(data) {
    const essential = ['firstName', 'lastName', 'email', 'phone'];
    return essential.every(field => data[field] && data[field].trim() !== '');
  }
};

// Make available globally
if (typeof window !== 'undefined') {
  window.Validators = Validators;
}

// Make available for Node.js (if needed for testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Validators;
}
