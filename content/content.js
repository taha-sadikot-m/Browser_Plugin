// Main content script - Form filling logic
console.log('Smart Form Filler: Content script loaded');

let userData = null;
let settings = null;
let filledFields = [];

// Load user data and settings on script load
loadData();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fillForm') {
    settings = request.settings;
    fillFormWithData(sendResponse);
    return true; // Keep channel open for async response
  } else if (request.action === 'dataUpdated') {
    loadData();
    sendResponse({ success: true });
  }
  return false;
});

// Load data from storage
function loadData() {
  chrome.storage.local.get(['userData', 'settings'], (result) => {
    userData = result.userData || {};
    settings = result.settings || {
      autoFillEnabled: true,
      showConfirmation: true,
      fillOptionalFields: true,
      highlightFields: true
    };
  });
}

// Main form filling function
async function fillFormWithData(sendResponse) {
  if (!userData || Object.keys(userData).length === 0) {
    sendResponse({ 
      success: false, 
      message: 'No saved data found. Please save your details first.' 
    });
    return;
  }

  try {
    // Wait for dynamic content
    await FormDetector.waitForDynamicContent();

    // Detect all fields
    const detectedFields = FormDetector.detectFields();
    
    if (detectedFields.length === 0) {
      sendResponse({ 
        success: false, 
        message: 'No form fields detected on this page' 
      });
      return;
    }

    console.log(`Detected ${detectedFields.length} fields`);

    // Reset filled fields tracker
    filledFields = [];

    // Identify and fill fields
    const fieldMappings = identifyFields(detectedFields);
    await fillIdentifiedFields(fieldMappings);

    // Add visual feedback
    if (settings.highlightFields) {
      highlightFilledFields();
    }

    sendResponse({ 
      success: true, 
      fieldsCount: filledFields.length,
      message: `Successfully filled ${filledFields.length} fields` 
    });

  } catch (error) {
    console.error('Error filling form:', error);
    sendResponse({ 
      success: false, 
      message: 'Error: ' + error.message 
    });
  }
}

// Identify field types using FieldMapper
function identifyFields(detectedFields) {
  const mappings = [];

  detectedFields.forEach(field => {
    const identification = FieldMapper.identifyFieldType(field);
    
    if (identification.type && identification.confidence >= 30) {
      mappings.push({
        field: field,
        fieldType: identification.type,
        confidence: identification.confidence
      });
    }
  });

  // Sort by confidence (highest first)
  mappings.sort((a, b) => b.confidence - a.confidence);

  return mappings;
}

// Fill identified fields with user data
async function fillIdentifiedFields(mappings) {
  const fieldTypesFilled = new Set();

  for (const mapping of mappings) {
    const { field, fieldType, confidence } = mapping;

    // Skip if we already filled this type (avoid duplicates)
    // Exception: allow multiple text fields like skills, bio, etc.
    const allowMultiple = ['skills', 'bio', 'coverLetter', 'references'];
    if (fieldTypesFilled.has(fieldType) && !allowMultiple.includes(fieldType)) {
      continue;
    }

    // Get data value for this field type
    let dataValue = getDataValue(fieldType);
    
    if (!dataValue) continue;

    // Skip optional fields if setting is disabled
    if (!settings.fillOptionalFields && !field.required) {
      continue;
    }

    // Fill the field
    const filled = await fillField(field, fieldType, dataValue);
    
    if (filled) {
      fieldTypesFilled.add(fieldType);
      filledFields.push({
        element: field.element,
        fieldType: fieldType,
        value: dataValue
      });
      console.log(`Filled ${fieldType} with confidence ${confidence}%`);
    }
  }

  // Handle special cases: split phone fields
  await handleSplitPhoneFields(mappings);
}

// Get data value for field type
function getDataValue(fieldType) {
  const mapping = {
    firstName: userData.firstName,
    lastName: userData.lastName,
    fullName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim(),
    email: userData.email,
    phone: userData.phone,
    countryCode: userData.countryCode,
    dateOfBirth: userData.dateOfBirth,
    address: userData.address,
    city: userData.city,
    state: userData.state,
    zipCode: userData.zipCode,
    country: userData.country,
    position: userData.currentPosition,
    company: userData.currentCompany,
    experience: userData.yearsExperience,
    salary: userData.expectedSalary,
    education: userData.education,
    university: userData.university,
    graduationYear: userData.graduationYear,
    skills: userData.skills,
    linkedin: userData.linkedin,
    github: userData.github,
    portfolio: userData.portfolio,
    resume: userData.resumeUrl,
    coverLetter: userData.coverLetter,
    bio: userData.bio
  };

  return mapping[fieldType];
}

// Fill individual field
async function fillField(field, fieldType, value) {
  try {
    const element = field.element;

    // Format data based on field type
    const dateFormat = FieldMapper.detectDateFormat(field);
    const formattedValue = FieldMapper.formatData(fieldType, value, dateFormat);

    if (!formattedValue) return false;

    // Handle different input types
    if (field.tagName === 'select') {
      return fillSelectField(element, formattedValue);
    } else if (field.type === 'checkbox') {
      return fillCheckbox(element, formattedValue);
    } else if (field.type === 'radio') {
      return fillRadio(element, formattedValue);
    } else if (field.type === 'date') {
      return fillDateField(element, formattedValue);
    } else if (field.type === 'file') {
      // File inputs can't be filled programmatically for security reasons
      return false;
    } else {
      // Text, email, tel, textarea, etc.
      return fillTextField(element, formattedValue);
    }
  } catch (error) {
    console.error(`Error filling field ${fieldType}:`, error);
    return false;
  }
}

// Fill text-based field
function fillTextField(element, value) {
  try {
    // Set value
    element.value = value;

    // Trigger events to notify the page
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));

    return true;
  } catch (error) {
    console.error('Error filling text field:', error);
    return false;
  }
}

// Fill select/dropdown field
function fillSelectField(element, value) {
  try {
    const options = Array.from(element.options);

    // Try exact match first
    let matchedOption = options.find(opt => 
      opt.value.toLowerCase() === value.toLowerCase() ||
      opt.textContent.toLowerCase() === value.toLowerCase()
    );

    // Try partial match
    if (!matchedOption) {
      matchedOption = options.find(opt => 
        opt.value.toLowerCase().includes(value.toLowerCase()) ||
        opt.textContent.toLowerCase().includes(value.toLowerCase())
      );
    }

    if (matchedOption) {
      element.value = matchedOption.value;
      element.dispatchEvent(new Event('change', { bubbles: true }));
      element.dispatchEvent(new Event('blur', { bubbles: true }));
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error filling select field:', error);
    return false;
  }
}

// Fill date field
function fillDateField(element, value) {
  try {
    // Convert to YYYY-MM-DD format for date input
    const date = new Date(value);
    if (isNaN(date.getTime())) return false;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    element.value = formattedDate;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));

    return true;
  } catch (error) {
    console.error('Error filling date field:', error);
    return false;
  }
}

// Fill checkbox
function fillCheckbox(element, value) {
  try {
    element.checked = Boolean(value);
    element.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  } catch (error) {
    return false;
  }
}

// Fill radio button
function fillRadio(element, value) {
  try {
    if (element.value === value) {
      element.checked = true;
      element.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

// Handle split phone fields (country code + phone number)
async function handleSplitPhoneFields(mappings) {
  const detectedFields = mappings.map(m => m.field);
  const splitPhones = FormDetector.isSplitPhoneField(detectedFields);

  for (const split of splitPhones) {
    try {
      // Fill country code
      if (userData.countryCode) {
        fillSelectField(split.countryCode.element, userData.countryCode);
      }

      // Fill phone number
      if (userData.phone) {
        fillTextField(split.phone.element, userData.phone);
      }
    } catch (error) {
      console.error('Error filling split phone field:', error);
    }
  }
}

// Highlight filled fields
function highlightFilledFields() {
  filledFields.forEach(({ element }) => {
    element.style.transition = 'all 0.3s ease';
    element.style.backgroundColor = '#e7f5e7';
    element.style.borderColor = '#28a745';

    // Remove highlight after 3 seconds
    setTimeout(() => {
      element.style.backgroundColor = '';
      element.style.borderColor = '';
    }, 3000);
  });
}

// Add keyboard shortcut (Ctrl+Shift+F to fill form)
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'F') {
    e.preventDefault();
    if (settings && settings.autoFillEnabled) {
      fillFormWithData((response) => {
        if (response.success) {
          showNotification(`✅ Filled ${response.fieldsCount} fields`, 'success');
        } else {
          showNotification(`❌ ${response.message}`, 'error');
        }
      });
    }
  }
});

// Show notification on page
function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background: ${type === 'success' ? '#28a745' : '#dc3545'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    animation: slideInRight 0.3s ease;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

console.log('Smart Form Filler: Ready to fill forms! Press Ctrl+Shift+F or click the extension icon.');
