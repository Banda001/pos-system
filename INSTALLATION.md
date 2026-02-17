# 📥 Installation Guide

## System Requirements

### Minimum Requirements
- **Operating System**: Windows 7+, macOS 10.10+, Linux (any modern distribution)
- **Browser**: Chrome 60+, Firefox 55+, Safari 11+, Edge 79+, Opera 47+
- **Storage**: 50MB free disk space
- **RAM**: 2GB (4GB recommended)
- **Screen**: 1024x768 minimum (1920x1080 recommended)

### Recommended Setup
- **Device**: Desktop computer or tablet
- **Browser**: Latest version of Chrome or Firefox
- **Storage**: 100MB+ for data growth
- **Connection**: Not required (works offline)
- **Printer**: For receipt printing (optional)

## Installation Methods

### Method 1: Direct Use (Recommended)
1. Download all files to a folder
2. Double-click `index.html`
3. System opens in your default browser
4. Start using immediately!

**Pros**: Instant setup, no installation needed  
**Cons**: None

### Method 2: Local Web Server
1. Install a local web server (e.g., Python's http.server)
2. Navigate to the POS folder
3. Run: `python -m http.server 8000`
4. Open browser to `http://localhost:8000`

**Pros**: More professional setup  
**Cons**: Requires technical knowledge

### Method 3: Browser Bookmark
1. Open `index.html` in browser
2. Bookmark the page (Ctrl+D / Cmd+D)
3. Access from bookmarks anytime

**Pros**: Quick access  
**Cons**: File path dependent

### Method 4: Desktop Shortcut
**Windows:**
1. Right-click `index.html`
2. Send to → Desktop (create shortcut)
3. Double-click shortcut to launch

**macOS:**
1. Drag `index.html` to Desktop while holding Cmd+Option
2. Creates alias
3. Double-click to launch

**Linux:**
1. Right-click `index.html`
2. Create Link
3. Move to Desktop

**Pros**: Easy desktop access  
**Cons**: None

## First-Time Setup

### Step 1: Verify Installation
1. Open the application
2. You should see the Sales Terminal
3. Sample products should be visible
4. Sidebar navigation should be present

### Step 2: Configure Store Settings
1. Click "⚙️ Settings" in sidebar
2. Enter your store information:
   - Store Name
   - Address
   - Phone Number
3. Set tax rate (default is 10%)
4. Choose currency
5. Configure receipt settings
6. Click "Save" buttons

### Step 3: Set Up Products
**Option A: Use Sample Products**
- System comes with 10 sample products
- Edit them to match your needs

**Option B: Import from CSV**
1. Prepare CSV file (see `sample_products.csv`)
2. Go to Products view
3. Click "📥 Import CSV"
4. Select your file

**Option C: Add Manually**
1. Go to Products view
2. Click "+ Add New Product"
3. Fill in details
4. Click "Save Product"

### Step 4: Add Customers (Optional)
1. Go to Customers view
2. Click "+ Add Customer"
3. Enter customer information
4. Click "Save Customer"

### Step 5: Test the System
1. Return to Sales view
2. Add products to cart
3. Click "Checkout"
4. Complete a test sale
5. Verify receipt prints correctly

## Browser Configuration

### Enable LocalStorage
LocalStorage should be enabled by default, but verify:

**Chrome:**
1. Settings → Privacy and security
2. Site Settings → Cookies and site data
3. Ensure "Allow sites to save data" is enabled

**Firefox:**
1. Options → Privacy & Security
2. Cookies and Site Data
3. Ensure storage is not blocked

**Safari:**
1. Preferences → Privacy
2. Uncheck "Block all cookies"

### Allow Pop-ups (for receipts)
**Chrome:**
1. Settings → Privacy and security
2. Site Settings → Pop-ups and redirects
3. Add your POS file location to "Allow"

**Firefox:**
1. Options → Privacy & Security
2. Permissions → Block pop-up windows
3. Add exception for POS location

### Printer Setup
1. Connect printer to computer
2. Install printer drivers
3. Set as default printer (optional)
4. Test print from browser
5. Enable "Auto-print receipts" in Settings

## Data Migration

### From Another POS System
1. Export data from old system
2. Format as CSV (for products)
3. Import using "📥 Import CSV"
4. Manually enter sales history if needed

### From Spreadsheet
1. Format spreadsheet with correct columns
2. Export as CSV
3. Import into POS system

### From Backup
1. Click "📥" icon in sidebar
2. Select backup JSON file
3. Confirm import
4. System reloads with restored data

## Multi-Device Setup

### Using on Multiple Devices
Since data is stored locally, each device has separate data.

**Option 1: Manual Sync**
1. Export data from Device A
2. Import data to Device B
3. Repeat as needed

**Option 2: Shared Folder**
1. Place POS files in shared network folder
2. Access from multiple devices
3. Note: Only one device at a time!

**Option 3: Cloud Storage**
1. Place POS files in Dropbox/OneDrive/Google Drive
2. Access from synced devices
3. Caution: Avoid simultaneous use

## Troubleshooting Installation

### Issue: Page Won't Load
**Solution:**
- Check file path is correct
- Try different browser
- Ensure all files are in same folder
- Check browser console for errors (F12)

### Issue: No Products Showing
**Solution:**
- Refresh page (F5)
- Check browser console
- Clear browser cache
- Verify localStorage is enabled

### Issue: Can't Save Data
**Solution:**
- Enable localStorage in browser
- Check available storage space
- Try incognito/private mode
- Clear browser data and retry

### Issue: Receipt Won't Print
**Solution:**
- Allow pop-ups in browser
- Check printer is connected
- Test browser print function
- Verify printer drivers installed

### Issue: Slow Performance
**Solution:**
- Close other browser tabs
- Clear browser cache
- Export old sales data
- Use modern browser version

## Security Recommendations

### For Business Use
1. **Dedicated Device**: Use a dedicated computer/tablet
2. **Browser Profile**: Create separate browser profile for POS
3. **Screen Lock**: Enable device lock when not in use
4. **Regular Backups**: Export data daily/weekly
5. **Secure Storage**: Store backups in safe location
6. **Access Control**: Limit who can access the device
7. **Updates**: Keep browser updated

### Data Protection
1. **Backup Schedule**: Set regular backup reminders
2. **Multiple Backups**: Keep multiple backup copies
3. **Off-site Storage**: Store one backup off-site
4. **Test Restores**: Periodically test backup restoration
5. **Encryption**: Consider encrypting backup files

## Uninstallation

### To Remove
1. Close browser
2. Delete POS folder
3. Clear browser data (optional):
   - Chrome: Settings → Privacy → Clear browsing data
   - Firefox: Options → Privacy → Clear Data
   - Safari: Preferences → Privacy → Manage Website Data

### To Keep Data
1. Export all data first (💾 icon)
2. Save backup file safely
3. Then delete POS folder

## Getting Help

### Resources
- **README.md**: Full documentation
- **QUICK_START.md**: Quick start guide
- **CHANGELOG.md**: Feature list
- **Browser Console**: Press F12 for error messages

### Common Questions
- **Q: Do I need internet?**  
  A: No, works completely offline

- **Q: Can I use on mobile?**  
  A: Yes, fully responsive design

- **Q: Is my data safe?**  
  A: Yes, stored locally on your device

- **Q: Can multiple people use it?**  
  A: One device at a time recommended

- **Q: How do I update?**  
  A: Download new version, import your data

## Next Steps

After installation:
1. ✅ Read QUICK_START.md
2. ✅ Configure your store settings
3. ✅ Add your products
4. ✅ Test a few sales
5. ✅ Set up backup schedule
6. ✅ Train your staff
7. ✅ Go live!

**Congratulations! Your POS system is ready to use! 🎉**
