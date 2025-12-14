// Tab switching functionality
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    
    // Remove active class from all tabs
    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    
    // Add active class to clicked tab
    btn.classList.add('active');
    document.getElementById(`${targetTab}-tab`).classList.add('active');
  });
});

// Form field IDs
const formFields = [
  'firstName', 'lastName', 'email', 'phone', 'countryCode', 'dateOfBirth',
  'address', 'city', 'state', 'zipCode', 'country',
  'currentPosition', 'currentCompany', 'yearsExperience', 'expectedSalary',
  'education', 'university', 'graduationYear', 'skills',
  'linkedin', 'github', 'portfolio',
  'resumeUrl', 'coverLetter', 'bio', 'references'
];

const settingFields = [
  'autoFillEnabled', 'showConfirmation', 'fillOptionalFields', 'highlightFields'
];

// Load saved data when popup opens
document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  loadSettings();
});

// Load user data from storage
function loadUserData() {
  chrome.storage.local.get(['userData'], (result) => {
    if (result.userData) {
      const data = result.userData;
      formFields.forEach(fieldId => {
        const element = document.getElementById(fieldId);
        if (element && data[fieldId]) {
          element.value = data[fieldId];
        }
      });
    }
  });
}

// Load settings
function loadSettings() {
  chrome.storage.local.get(['settings'], (result) => {
    if (result.settings) {
      const settings = result.settings;
      settingFields.forEach(fieldId => {
        const element = document.getElementById(fieldId);
        if (element && settings[fieldId] !== undefined) {
          element.checked = settings[fieldId];
        }
      });
    }
  });
}

// Save button handler
document.getElementById('saveBtn').addEventListener('click', () => {
  const userData = {};
  const settings = {};
  
  // Collect form data
  formFields.forEach(fieldId => {
    const element = document.getElementById(fieldId);
    if (element) {
      userData[fieldId] = element.value.trim();
    }
  });
  
  // Collect settings
  settingFields.forEach(fieldId => {
    const element = document.getElementById(fieldId);
    if (element) {
      settings[fieldId] = element.checked;
    }
  });
  
  // Validate required fields
  if (!userData.firstName || !userData.lastName || !userData.email) {
    showStatus('Please fill in required fields (First Name, Last Name, Email)', 'error');
    return;
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(userData.email)) {
    showStatus('Please enter a valid email address', 'error');
    return;
  }
  
  // Save to storage
  chrome.storage.local.set({ userData, settings }, () => {
    showStatus('✅ Data saved successfully!', 'success');
    
    // Notify content scripts that data has been updated
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'dataUpdated'
        }).catch(() => {
          // Ignore errors if content script is not loaded
        });
      }
    });
  });
});

// Fill form button handler
document.getElementById('fillBtn').addEventListener('click', async () => {
  const settings = {};
  settingFields.forEach(fieldId => {
    const element = document.getElementById(fieldId);
    if (element) {
      settings[fieldId] = element.checked;
    }
  });
  
  if (!settings.autoFillEnabled) {
    showStatus('Auto-fill is disabled. Please enable it in settings.', 'error');
    return;
  }
  
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    
    if (!tab) {
      showStatus('No active tab found', 'error');
      return;
    }
    
    // Check if we need confirmation
    if (settings.showConfirmation) {
      if (!confirm('Fill the form on the current page with your saved data?')) {
        return;
      }
    }
    
    // Send message to content script
    chrome.tabs.sendMessage(tab.id, {
      action: 'fillForm',
      settings: settings
    }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus('❌ Please refresh the page and try again', 'error');
        return;
      }
      
      if (response && response.success) {
        showStatus(`✅ Filled ${response.fieldsCount} fields successfully!`, 'success');
      } else {
        showStatus(response?.message || 'No form fields found on this page', 'error');
      }
    });
  } catch (error) {
    showStatus('Error: ' + error.message, 'error');
  }
});

// Export data
document.getElementById('exportBtn').addEventListener('click', () => {
  chrome.storage.local.get(['userData', 'settings'], (result) => {
    const data = {
      userData: result.userData || {},
      settings: result.settings || {},
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `form-filler-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showStatus('✅ Data exported successfully!', 'success');
  });
});

// Import data
document.getElementById('importBtn').addEventListener('click', () => {
  document.getElementById('importFile').click();
});

document.getElementById('importFile').addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      
      if (data.userData && data.settings) {
        chrome.storage.local.set({
          userData: data.userData,
          settings: data.settings
        }, () => {
          loadUserData();
          loadSettings();
          showStatus('✅ Data imported successfully!', 'success');
        });
      } else {
        showStatus('❌ Invalid data format', 'error');
      }
    } catch (error) {
      showStatus('❌ Error parsing file: ' + error.message, 'error');
    }
  };
  reader.readAsText(file);
});

// Clear all data
document.getElementById('clearBtn').addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all saved data? This action cannot be undone.')) {
    chrome.storage.local.clear(() => {
      formFields.forEach(fieldId => {
        const element = document.getElementById(fieldId);
        if (element) {
          element.value = '';
        }
      });
      showStatus('✅ All data cleared', 'success');
    });
  }
});

// Show status message
function showStatus(message, type) {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
  
  setTimeout(() => {
    statusDiv.textContent = '';
    statusDiv.className = 'status';
  }, 4000);
}
