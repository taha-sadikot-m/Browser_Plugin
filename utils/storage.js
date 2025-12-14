// Storage utility functions
const Storage = {
  // Save user data
  async saveUserData(data) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ userData: data }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  // Get user data
  async getUserData() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(['userData'], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result.userData || {});
        }
      });
    });
  },

  // Save settings
  async saveSettings(settings) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ settings: settings }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  // Get settings
  async getSettings() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(['settings'], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result.settings || {
            autoFillEnabled: true,
            showConfirmation: true,
            fillOptionalFields: true,
            highlightFields: true
          });
        }
      });
    });
  },

  // Clear all data
  async clearAll() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.clear(() => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  // Get specific field
  async getField(key) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get([key], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result[key]);
        }
      });
    });
  },

  // Set specific field
  async setField(key, value) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [key]: value }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  // Get storage usage
  async getStorageInfo() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.getBytesInUse(null, (bytesInUse) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          const maxBytes = chrome.storage.local.QUOTA_BYTES || 5242880; // 5MB default
          resolve({
            used: bytesInUse,
            max: maxBytes,
            percentage: (bytesInUse / maxBytes) * 100
          });
        }
      });
    });
  }
};

// Make available globally
if (typeof window !== 'undefined') {
  window.Storage = Storage;
}

// Make available for Node.js (if needed for testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Storage;
}
