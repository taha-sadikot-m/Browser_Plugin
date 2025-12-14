// Background service worker
console.log('Smart Form Filler: Background service worker started');

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Smart Form Filler installed successfully!');
    
    // Set default settings
    chrome.storage.local.set({
      settings: {
        autoFillEnabled: true,
        showConfirmation: true,
        fillOptionalFields: true,
        highlightFields: true
      }
    });
    
    // Open welcome page or instructions
    chrome.tabs.create({
      url: 'popup/popup.html'
    });
  } else if (details.reason === 'update') {
    console.log('Smart Form Filler updated to version ' + chrome.runtime.getManifest().version);
  }
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getData') {
    // Retrieve user data and send back
    chrome.storage.local.get(['userData', 'settings'], (result) => {
      sendResponse({
        userData: result.userData || {},
        settings: result.settings || {}
      });
    });
    return true; // Keep channel open for async response
  }
  
  if (request.action === 'saveData') {
    // Save user data
    chrome.storage.local.set({
      userData: request.userData,
      settings: request.settings
    }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (request.action === 'getStats') {
    // Get usage statistics (could be expanded)
    chrome.storage.local.get(['stats'], (result) => {
      sendResponse(result.stats || { formsFilledCount: 0 });
    });
    return true;
  }
  
  return false;
});

// Handle browser action click (if popup is not available)
chrome.action.onClicked.addListener((tab) => {
  // This will only fire if no popup is defined
  // Since we have a popup, this is a fallback
  console.log('Extension icon clicked on tab:', tab.id);
});

// Listen for tab updates to potentially inject content scripts
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Tab has finished loading
    // Content scripts are automatically injected via manifest
    console.log('Tab loaded:', tab.url);
  }
});

// Context menu integration (optional enhancement)
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'fillForm',
    title: 'Fill form with saved data',
    contexts: ['editable']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'fillForm') {
    // Send message to content script to fill form
    chrome.tabs.sendMessage(tab.id, {
      action: 'fillForm',
      settings: {} // Will use default settings
    });
  }
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
  if (command === 'fill-form') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'fillForm',
          settings: {}
        });
      }
    });
  }
});

// Track form filling statistics
function incrementStats() {
  chrome.storage.local.get(['stats'], (result) => {
    const stats = result.stats || { formsFilledCount: 0 };
    stats.formsFilledCount++;
    stats.lastFilled = new Date().toISOString();
    
    chrome.storage.local.set({ stats });
  });
}

// Export function to be used by other scripts
function notifyContentScripts(message) {
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, message).catch(() => {
        // Ignore errors for tabs without content script
      });
    });
  });
}

console.log('Smart Form Filler: Background service worker ready');
