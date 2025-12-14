# 📋 Installation Instructions - Smart Form Filler

## System Requirements

- **Browser**: Chrome 96+, Edge 96+, Brave (latest), or Firefox 91+
- **Operating System**: Windows, macOS, or Linux
- **Storage**: ~5MB free space
- **Permissions**: Developer mode enabled (for unpacked extension)

---

## Quick Install (5 Minutes)

### Step 1: Download/Clone Repository

**Option A: Download ZIP**
```
1. Download the Browser_Plugin folder
2. Extract to a permanent location (DO NOT delete after installation)
3. Remember the path (e.g., C:\Extensions\Browser_Plugin)
```

**Option B: Git Clone**
```bash
git clone <repository-url>
cd Browser_Plugin
```

### Step 2: Generate Icons (One-time)

The extension includes pre-generated PNG icons. If they're missing:

```powershell
# Run in PowerShell from Browser_Plugin folder:
.\create-icons.ps1
```

Or manually copy the SVG files and rename to .png:
```
assets/icon16.svg → icon16.png
assets/icon48.svg → icon48.png
assets/icon128.svg → icon128.png
```

### Step 3: Install in Browser

#### For Chrome / Chromium / Edge / Brave

1. **Open Extensions Page**
   - Chrome: Navigate to `chrome://extensions/`
   - Edge: Navigate to `edge://extensions/`
   - Brave: Navigate to `brave://extensions/`
   - Or: Menu → Extensions → Manage Extensions

2. **Enable Developer Mode**
   - Look for "Developer mode" toggle (usually top-right)
   - Turn it ON

3. **Load Extension**
   - Click "Load unpacked" button
   - Navigate to and select the `Browser_Plugin` folder
   - Click "Select Folder"

4. **Verify Installation**
   - Extension card appears
   - Status shows "Enabled"
   - Icon appears in toolbar (you may need to click the puzzle icon to pin it)

#### For Firefox

1. **Open Debugging Page**
   - Navigate to `about:debugging#/runtime/this-firefox`

2. **Load Temporary Add-on**
   - Click "Load Temporary Add-on..." button
   - Navigate to `Browser_Plugin` folder
   - Select `manifest.json`
   - Click "Open"

3. **Note**
   - Firefox loads extensions temporarily
   - Extension unloads when browser restarts
   - For permanent install, extension needs Mozilla signing

---

## Post-Installation Setup

### Step 1: Pin Extension (Recommended)

**Chrome/Edge/Brave:**
```
1. Click puzzle icon (🧩) in toolbar
2. Find "Smart Form Filler"
3. Click pin icon to keep it visible
```

**Firefox:**
```
Extension icon appears automatically in toolbar
```

### Step 2: Configure Permissions

The extension needs:
- ✅ Storage access (to save your data)
- ✅ Active tab (to fill forms on current page)
- ✅ Scripting (to interact with page forms)

These are granted automatically during installation.

### Step 3: Initial Data Entry

1. Click extension icon
2. Enter your information:
   - **Required**: First Name, Last Name, Email
   - **Recommended**: Phone, Address, Professional Details
3. Click "💾 Save Data"
4. Confirm success message

---

## Verification Steps

### ✅ Checklist

After installation, verify:

- [ ] Extension icon visible in toolbar
- [ ] Clicking icon opens popup
- [ ] Popup has 4 tabs (Personal, Professional, Documents, Settings)
- [ ] No error messages in `chrome://extensions/`
- [ ] Can save and load data
- [ ] Test form fill works

### Test Installation

1. Create a test HTML file:

```html
<!DOCTYPE html>
<html>
<body>
    <h2>Test Form</h2>
    <form>
        <input type="text" name="firstName" placeholder="First Name"><br>
        <input type="text" name="lastName" placeholder="Last Name"><br>
        <input type="email" name="email" placeholder="Email"><br>
        <input type="tel" name="phone" placeholder="Phone"><br>
        <button type="submit">Submit</button>
    </form>
</body>
</html>
```

2. Open the file in browser
3. Click extension → "✨ Fill Form"
4. Fields should auto-fill

---

## Troubleshooting Installation

### Problem: "Failed to load extension"

**Causes:**
- Missing manifest.json
- Corrupted files
- Wrong folder selected

**Solution:**
1. Verify `manifest.json` exists in Browser_Plugin folder
2. Re-download/clone files
3. Select the root Browser_Plugin folder (not a subfolder)

### Problem: "Manifest version not supported"

**Cause:** Browser version too old

**Solution:** Update browser to:
- Chrome 96+
- Edge 96+
- Firefox 91+

### Problem: Icons not showing

**Cause:** PNG icons missing

**Solution:**
```powershell
# Run from Browser_Plugin folder:
.\create-icons.ps1
```

Or use any SVG to PNG converter online for the 3 SVG files.

### Problem: Extension loads but doesn't work

**Solution:**
1. Open developer console (F12)
2. Check for errors
3. Refresh the page
4. Try reloading extension at `chrome://extensions/`

### Problem: "Content script not loaded"

**Solution:**
- Refresh the web page
- Check if site has strict CSP (Content Security Policy)
- Try a different website

---

## Updating the Extension

### When you modify code:

1. Make your changes
2. Go to `chrome://extensions/`
3. Find "Smart Form Filler"
4. Click reload icon (🔄)
5. Refresh any open tabs

### When pulling updates from git:

```bash
git pull origin main
# Then reload in browser as above
```

---

## Uninstalling

### Complete Removal:

1. **Remove from Browser:**
   - Go to `chrome://extensions/`
   - Find "Smart Form Filler"
   - Click "Remove"
   - Confirm

2. **Delete Data (Optional):**
   - Extension data is automatically deleted
   - Or: Chrome → Settings → Privacy → Clear browsing data → Cached images and files

3. **Delete Files:**
   - Delete the Browser_Plugin folder from your computer

---

## Multiple Browser Installation

You can install on multiple browsers simultaneously:

```
✅ Chrome
✅ Edge  
✅ Brave
⚠️ Firefox (temporary only)
```

Each browser maintains separate data storage.

---

## Development Installation

For developers wanting to modify the extension:

1. Fork/clone repository
2. Make modifications
3. Load as unpacked extension
4. Test changes
5. Reload extension after each change
6. Submit pull request (optional)

### Developer Tools

```javascript
// Access in console:
- FormDetector.detectFields()    // See detected fields
- FieldMapper.identifyFieldType(field)  // Check identification
- chrome.storage.local.get()     // View stored data
```

---

## Security Notes 🔒

✅ **Safe to install:**
- Open source code
- No external connections
- Local data storage only
- No telemetry/tracking
- No ads or monetization

⚠️ **Important:**
- Don't share your exported data files (contains personal info)
- Keep the Browser_Plugin folder in a safe location
- Extension only accesses pages when you use it

---

## Getting Help

**Installation issues?**

1. Check console for errors (F12)
2. Review [TESTING.md](TESTING.md) for debugging tips
3. See [README.md](README.md) for feature documentation
4. Check [QUICK_START.md](QUICK_START.md) for usage guide

**Still stuck?**
- Open an issue on GitHub
- Include: Browser version, OS, error messages, console output

---

## Success! 🎉

Once installed, you should see:
- ✅ Extension icon in toolbar
- ✅ Popup opens with form interface
- ✅ Can save and retrieve data
- ✅ Forms auto-fill on supported sites

**Next Step:** See [QUICK_START.md](QUICK_START.md) to start using the extension!

---

**Installation Date:** _____________

**Browser:** _____________

**Version:** 1.0.0

**Notes:** 
_________________________________
_________________________________
_________________________________
