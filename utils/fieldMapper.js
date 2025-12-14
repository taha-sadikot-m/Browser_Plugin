// Field mapping patterns and intelligence
const FieldMapper = {
  // Field type patterns with weights for scoring
  patterns: {
    firstName: {
      names: ['firstname', 'first_name', 'first-name', 'fname', 'forename', 'given_name', 'givenname'],
      labels: ['first name', 'given name', 'forename'],
      placeholders: ['first', 'john', 'enter first name'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    lastName: {
      names: ['lastname', 'last_name', 'last-name', 'lname', 'surname', 'family_name', 'familyname'],
      labels: ['last name', 'surname', 'family name'],
      placeholders: ['last', 'doe', 'enter last name'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    fullName: {
      names: ['name', 'fullname', 'full_name', 'full-name', 'completename', 'complete_name'],
      labels: ['full name', 'your name', 'name', 'complete name'],
      placeholders: ['john doe', 'enter your name', 'full name'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    email: {
      names: ['email', 'e-mail', 'e_mail', 'emailaddress', 'email_address', 'mail', 'user_email'],
      labels: ['email', 'e-mail', 'email address', 'your email'],
      placeholders: ['email', 'your@email.com', 'enter email'],
      types: ['email'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    phone: {
      names: ['phone', 'telephone', 'mobile', 'cell', 'phonenumber', 'phone_number', 'contact', 'contactnumber'],
      labels: ['phone', 'telephone', 'mobile', 'contact number', 'phone number'],
      placeholders: ['phone', '123-456-7890', 'enter phone', 'mobile number'],
      types: ['tel'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    countryCode: {
      names: ['countrycode', 'country_code', 'country-code', 'dialcode', 'dial_code', 'phonecode', 'calling_code'],
      labels: ['country code', 'dial code', 'calling code'],
      placeholders: ['+1', '+44', '+91'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    address: {
      names: ['address', 'street', 'street_address', 'address1', 'address_1', 'streetaddress', 'addressline1'],
      labels: ['address', 'street address', 'street', 'address line 1'],
      placeholders: ['address', 'street address', '123 main st'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    city: {
      names: ['city', 'town', 'locality', 'municipality'],
      labels: ['city', 'town', 'locality'],
      placeholders: ['city', 'new york', 'enter city'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    state: {
      names: ['state', 'province', 'region', 'stateprovince', 'state_province'],
      labels: ['state', 'province', 'region', 'state/province'],
      placeholders: ['state', 'province', 'ny', 'ca'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    zipCode: {
      names: ['zip', 'zipcode', 'zip_code', 'postal', 'postalcode', 'postal_code', 'postcode'],
      labels: ['zip code', 'postal code', 'zip', 'postcode'],
      placeholders: ['zip', 'postal code', '12345'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    country: {
      names: ['country', 'nation', 'countryname', 'country_name'],
      labels: ['country', 'nation'],
      placeholders: ['country', 'select country'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    dateOfBirth: {
      names: ['dob', 'dateofbirth', 'date_of_birth', 'birthdate', 'birth_date', 'birthday', 'bday'],
      labels: ['date of birth', 'birth date', 'dob', 'birthday'],
      placeholders: ['mm/dd/yyyy', 'dd/mm/yyyy', 'date of birth'],
      types: ['date'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    position: {
      names: ['position', 'jobtitle', 'job_title', 'title', 'role', 'designation', 'currentposition'],
      labels: ['position', 'job title', 'title', 'current position', 'role'],
      placeholders: ['software engineer', 'your position', 'job title'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    company: {
      names: ['company', 'employer', 'organization', 'companyname', 'company_name', 'currentcompany'],
      labels: ['company', 'employer', 'organization', 'company name'],
      placeholders: ['company', 'employer name', 'your company'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    experience: {
      names: ['experience', 'yearsexperience', 'years_experience', 'yearofexperience', 'exp', 'workexperience'],
      labels: ['experience', 'years of experience', 'work experience', 'years experience'],
      placeholders: ['years', '5', 'experience'],
      types: ['number'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    salary: {
      names: ['salary', 'expectedsalary', 'expected_salary', 'compensation', 'pay', 'ctc'],
      labels: ['salary', 'expected salary', 'compensation', 'salary expectation'],
      placeholders: ['salary', '100000', 'expected salary'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    education: {
      names: ['education', 'degree', 'qualification', 'highestdegree', 'highest_degree', 'educationlevel'],
      labels: ['education', 'degree', 'qualification', 'education level'],
      placeholders: ['bachelor', 'degree', 'education'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    university: {
      names: ['university', 'school', 'college', 'institution', 'alma_mater', 'almamater'],
      labels: ['university', 'school', 'college', 'institution'],
      placeholders: ['university', 'school name', 'college'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    graduationYear: {
      names: ['graduationyear', 'graduation_year', 'gradyear', 'grad_year', 'yeargraduated', 'year_graduated'],
      labels: ['graduation year', 'year graduated', 'grad year'],
      placeholders: ['yyyy', '2020', 'graduation year'],
      types: ['number'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    skills: {
      names: ['skills', 'skill', 'expertise', 'competencies', 'abilities', 'technologies'],
      labels: ['skills', 'technical skills', 'expertise', 'competencies'],
      placeholders: ['skills', 'your skills', 'technologies'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    linkedin: {
      names: ['linkedin', 'linkedinurl', 'linkedin_url', 'linkedin_profile', 'linkedinprofile'],
      labels: ['linkedin', 'linkedin profile', 'linkedin url'],
      placeholders: ['linkedin.com', 'linkedin profile', 'linkedin url'],
      types: ['url'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    github: {
      names: ['github', 'githuburl', 'github_url', 'github_profile', 'githubprofile'],
      labels: ['github', 'github profile', 'github url'],
      placeholders: ['github.com', 'github profile', 'github url'],
      types: ['url'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    portfolio: {
      names: ['portfolio', 'website', 'portfoliourl', 'portfolio_url', 'personalwebsite', 'personal_website'],
      labels: ['portfolio', 'website', 'portfolio url', 'personal website'],
      placeholders: ['website', 'portfolio url', 'your website'],
      types: ['url'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    resume: {
      names: ['resume', 'cv', 'resumeurl', 'resume_url', 'cvurl', 'cv_url', 'resumefile'],
      labels: ['resume', 'cv', 'resume url', 'curriculum vitae'],
      placeholders: ['resume', 'upload resume', 'cv'],
      types: ['file', 'url'],
      weight: { name: 35, label: 25, placeholder: 20, type: 20 }
    },
    coverLetter: {
      names: ['coverletter', 'cover_letter', 'letter', 'coverlettertext', 'cover_letter_text'],
      labels: ['cover letter', 'letter of interest', 'motivation letter'],
      placeholders: ['cover letter', 'your cover letter', 'letter'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    },
    bio: {
      names: ['bio', 'biography', 'about', 'summary', 'profile', 'description', 'aboutyou', 'about_you'],
      labels: ['bio', 'about', 'summary', 'profile', 'about you'],
      placeholders: ['about', 'tell us about yourself', 'your bio'],
      weight: { name: 40, label: 30, placeholder: 20, type: 10 }
    }
  },

  // Calculate confidence score for field matching
  calculateScore(field, pattern) {
    let score = 0;
    const weights = pattern.weight;
    
    // Check field name
    if (field.name) {
      const fieldName = field.name.toLowerCase().replace(/[_\-\s]/g, '');
      if (pattern.names.some(n => fieldName.includes(n) || n.includes(fieldName))) {
        score += weights.name;
      }
    }
    
    // Check field ID
    if (field.id) {
      const fieldId = field.id.toLowerCase().replace(/[_\-\s]/g, '');
      if (pattern.names.some(n => fieldId.includes(n) || n.includes(fieldId))) {
        score += weights.name;
      }
    }
    
    // Check label text
    if (field.label) {
      const labelText = field.label.toLowerCase();
      if (pattern.labels && pattern.labels.some(l => labelText.includes(l))) {
        score += weights.label;
      }
    }
    
    // Check placeholder
    if (field.placeholder) {
      const placeholderText = field.placeholder.toLowerCase();
      if (pattern.placeholders && pattern.placeholders.some(p => placeholderText.includes(p))) {
        score += weights.placeholder;
      }
    }
    
    // Check input type
    if (field.type && pattern.types) {
      if (pattern.types.includes(field.type)) {
        score += weights.type;
      }
    }
    
    return score;
  },

  // Identify field type
  identifyFieldType(field) {
    let bestMatch = null;
    let highestScore = 0;
    const minScore = 30; // Minimum confidence threshold
    
    for (const [fieldType, pattern] of Object.entries(this.patterns)) {
      const score = this.calculateScore(field, pattern);
      if (score > highestScore && score >= minScore) {
        highestScore = score;
        bestMatch = fieldType;
      }
    }
    
    return {
      type: bestMatch,
      confidence: highestScore
    };
  },

  // Format data for specific field type
  formatData(fieldType, value, dateFormat = 'MM/DD/YYYY') {
    if (!value) return '';
    
    switch (fieldType) {
      case 'dateOfBirth':
      case 'graduationYear':
        return this.formatDate(value, dateFormat);
      
      case 'phone':
        return this.formatPhone(value);
      
      case 'salary':
        return value.toString().replace(/\D/g, '');
      
      case 'skills':
        // Check if field expects comma-separated or newline-separated
        return value;
      
      default:
        return value;
    }
  },

  // Format date based on detected format
  formatDate(dateString, targetFormat) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    switch (targetFormat.toUpperCase()) {
      case 'MM/DD/YYYY':
        return `${month}/${day}/${year}`;
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`;
      case 'YYYY-MM-DD':
        return `${year}-${month}-${day}`;
      case 'DD-MM-YYYY':
        return `${day}-${month}-${year}`;
      default:
        return `${month}/${day}/${year}`;
    }
  },

  // Format phone number
  formatPhone(phone) {
    if (!phone) return '';
    // Remove all non-numeric characters
    return phone.replace(/\D/g, '');
  },

  // Detect date format from placeholder or existing value
  detectDateFormat(field) {
    const placeholder = (field.placeholder || '').toLowerCase();
    const label = (field.label || '').toLowerCase();
    
    if (placeholder.includes('dd/mm') || label.includes('dd/mm')) {
      return 'DD/MM/YYYY';
    } else if (placeholder.includes('yyyy-mm-dd') || field.type === 'date') {
      return 'YYYY-MM-DD';
    } else {
      return 'MM/DD/YYYY'; // Default US format
    }
  }
};

// Make available to content script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FieldMapper;
}
