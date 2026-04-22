# RAAS DANDIYA EVENT - System Guide

## ✅ System Status: FULLY OPERATIONAL

### Implementation Summary

#### 1. **Admin Portal** (`admin.html`, `admin.js`)
- **Login**: Username: `admin` | Password: `admin123` (No demo hint displayed)
- **Features**:
  - Create Events with full details
  - Add multiple ticket types with categories:
    - Single Pass (1 person)
    - Couple Pass (2 people)
    - Group of 5 (5 people)
    - Group of 10 (10 people)
    - **Group of 20 (20 people)** ✨ NEW
  - Edit/Delete events
  - View Analytics
  - Automatic QR code generation for tickets
  - People permitted field (auto-fills based on category)

#### 2. **Main Website** (`index.html`, `app.js`)
- **Landing Page**: Hero section with featured events
- **Events Listing**: All events with pricing and details
- **Event Details**: Full event information with venue
- **Booking System**:
  - Select ticket types and quantities
  - Multi-step checkout with customer info
  - Payment processing simulation
- **User Dashboard** ("My Tickets"):
  - View all purchased tickets
  - Shows ticket status (VALID or USED)
  - Displays ticket type and people permitted
  - View QR code with details
  - **Download Ticket as PDF** ✨ NEW

#### 3. **Ticket Scanner** (`scan.html`, `scan.js`)
- **Two Scan Modes**:
  - Camera Scanner: Real-time QR code scanning
  - Manual Entry: Enter QR data manually
- **Validation Features**:
  - Checks ticket validity
  - Prevents duplicate scans
  - Marks tickets as USED after first scan
  - Shows detailed ticket information
  - Audio feedback (success/error sounds)
- **Status Management**:
  - ✓ VALID: First scan - Entry granted, marked as USED
  - ✗ ALREADY USED: Subsequent scans - Entry denied
  - ✗ NOT FOUND: Invalid QR code

#### 4. **QR Code & PDF System** 
- **QR Code Generation**:
  - Format: `RAAS-{TICKET_ID}-{EVENT_ID}`
  - Generated automatically when ticket is created
  - Dynamic generation in ticket view
  - High-quality error correction (Level H)
  
- **PDF Download**:
  - Professional ticket layout
  - Includes QR code
  - Full ticket details (customer, event, date, time, type, amount)
  - Status indicator
  - Filename: `ticket-{TICKET_ID}.pdf`

#### 5. **Data Management**
- **localStorage Keys**:
  - `allEvents`: All created events
  - `userTickets`: All purchased tickets
  - `adminLoggedIn`: Admin session status
- **No Demo Data**: All localStorage initialized empty
- **Clean Initialization**: System ready for live use

---

## 🚀 Quick Start Guide

### For Admin (Event Creation)
1. Go to: `admin.html`
2. Login: `admin` / `admin123`
3. Click "Create Event"
4. Fill event details (title, date, location, etc.)
5. Upload event banner
6. Add ticket types:
   - Select category (Single Pass, Couple Pass, Group of 5, Group of 10, Group of 20)
   - Enter price
   - People permitted auto-fills
   - Add description
7. Click "Create Event"
8. Event appears on main website

### For Users (Book Tickets)
1. Go to: `index.html` (Main Website)
2. Browse events or click "Explore Events"
3. Click on an event to view details
4. Select ticket type and quantity
5. Click "Proceed to Checkout"
6. Enter customer details (name, email, phone)
7. Complete payment
8. Receive confirmation with Ticket ID
9. Ticket appears in "My Tickets" dashboard
10. Click "View QR Code" to see ticket details
11. Click "Download PDF" to save ticket

### For Scanner (Venue Entry)
1. Go to: `scan.html`
2. Choose scanning method:
   - **Camera**: Point at QR code
   - **Manual**: Paste QR data
3. First scan: ✓ Entry Granted (ticket marked as USED)
4. Subsequent scans: ✗ Entry Denied (already used)

---

## 📋 Ticket Categories & Pricing

| Category | People | Best For | Example Price |
|----------|--------|----------|----------------|
| Single Pass | 1 | Individual | ₹500 |
| Couple Pass | 2 | Couples | ₹900 |
| Group of 5 | 5 | Small groups | ₹2,000 |
| Group of 10 | 10 | Larger groups | ₹3,500 |
| Group of 20 | 20 | Large organizations | ₹6,500 |

---

## 🔒 Security Features

✓ **Admin Authentication**: Login required for event creation
✓ **One-Time Use Tickets**: Each ticket scanned only once
✓ **QR Code Validation**: Unique QR per ticket
✓ **Duplicate Prevention**: System checks for already-used tickets
✓ **Status Tracking**: VALID/USED/INVALID states
✓ **Audit Trail**: First scan timestamp recorded

---

## 📱 Browser Requirements

- Modern browser (Chrome, Firefox, Safari, Edge)
- Camera access for QR scanning (Camera mode)
- JavaScript enabled
- Local storage enabled

---

## 🔧 Technical Details

**Libraries Used**:
- QRCode.js - QR code generation
- html2pdf.js - PDF generation
- Font: Inter (Google Fonts)

**Data Storage**: Browser localStorage (synchronous)

**QR Format**: 
- Text: `RAAS-{TICKET_ID}-{EVENT_ID}`
- Size: 200x200 pixels
- Error Correction: Level H

---

## ✨ Recent Updates

✅ Group of 20 ticket category added
✅ PDF download functionality implemented  
✅ Enhanced ticket details display
✅ Admin credentials: admin/admin123 (demo hint removed)
✅ One-time use validation
✅ QR code generation per ticket
✅ Complete workflow verified
✅ No demo data initialized

---

## 🆘 Troubleshooting

**Issue**: Tickets not appearing
- **Solution**: Check if admin is logged in and events created
- **Check**: `allEvents` in browser localStorage

**Issue**: QR code not scanning
- **Solution**: Ensure good lighting, clear QR image
- **Alternative**: Use manual entry mode

**Issue**: PDF not downloading
- **Solution**: Check if ad blocker is blocking download
- **Alternative**: Try different browser

**Issue**: Admin login not working
- **Solution**: Clear browser cache and localStorage
- **Credentials**: username=`admin`, password=`admin123`

---

## 📞 Support

For issues or questions:
- Check browser console for errors (F12)
- Verify localStorage is enabled
- Try clearing cache and cookies
- Test in incognito/private mode

---

**Version**: 1.0 (Complete Implementation)
**Last Updated**: April 22, 2026
**Status**: Production Ready ✅
