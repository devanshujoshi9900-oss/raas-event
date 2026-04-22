# RAAS DANDIYA EVENT - System Structure

## 📋 Project Overview
The application has been restructured into three separate portals with a professional branding update from "NinjaTickets" to "RAAS DANDIYA EVENT".

---

## 🏠 Portal Structure

### 1. **Main Website** (`index.html`)
**Purpose**: User-facing event browsing and ticketing platform
- Browse and explore events
- View event details
- Manage purchased tickets in user dashboard
- Mobile-friendly navigation

**Features**:
- ✓ Event listings with filtering and sorting
- ✓ User ticket management
- ✓ Responsive design
- ✓ Clean navigation (Home, Events, My Tickets)

**Access**: Open `index.html` in browser
**Demo Credentials**: Not required for browsing

---

### 2. **Admin Portal** (`admin.html`)
**Purpose**: Event creation and management for administrators
- Create new events with professional forms
- Upload event banners
- Manage ticket types with detailed options
- View analytics and event statistics

**Features**:
- ✓ Secure login (Demo: admin / admin123)
- ✓ Create events with:
  - Event title, category, date, time, location
  - Detailed description
  - Professional banner upload (1200x400px recommended)
  - Multiple ticket types
  - **NEW: People Permitted field** (e.g., 1 for Single, 2 for Couple, 4 for Group)
  - Additional options (Featured, Limited Seats)
- ✓ View all created events
- ✓ Analytics dashboard with stats:
  - Total events created
  - Total tickets available
  - Total potential revenue
  - Active upcoming events

**Access**: Visit `admin.html`
**Demo Login**: 
- Admin ID: `admin`
- Password: `admin123`

---

### 3. **Ticket Scanner Portal** (`scan.html`)
**Purpose**: Dedicated QR code ticket verification and entry validation
- Professional ticket scanning interface
- Two scanning modes available

**Features**:
- ✓ **Camera Scanner Mode**:
  - Real-time QR code detection
  - Live video feed from device camera
  - Flash toggle for low-light environments
  - Automatic ticket validation
  - Success/Error audio feedback

- ✓ **Manual Entry Mode**:
  - Paste or type QR code data manually
  - Useful for issues with camera scanning
  - One-click verification

- ✓ **Ticket Information Display**:
  - Event name and details
  - Ticket type
  - **People Permitted count**
  - Entry status
  - Visual success/error indicators

**Access**: Visit `scan.html` from main website or directly
**Demo QR Code**: Generate tickets in admin portal (they automatically get QR codes)

---

## 🔄 Workflow

### Creating and Selling Tickets:
```
Admin Portal
    ↓
Admin logs in (admin/admin123)
    ↓
Clicks "Create Event"
    ↓
Fills event details (title, banner, etc.)
    ↓
Adds ticket types (with People Permitted field)
    ↓
Submits event
    ↓
QR codes auto-generated for each ticket
    ↓
Events appear on main website
    ↓
Users browse and purchase tickets
    ↓
Users receive tickets with QR codes
```

### Scanning Tickets at Entry:
```
Entry point staff
    ↓
Opens scan.html on device
    ↓
Selects "Camera Scanner"
    ↓
Points camera at ticket QR code
    ↓
System validates ticket
    ↓
Shows success/error with ticket details
    ↓
Includes "People Permitted" info
```

---

## 📱 Navigation

### Main Website
- **Desktop Navigation**: 
  - Home
  - Events
  - Categories
  - My Tickets
  - Explore Events button

- **Mobile Navigation**:
  - Home
  - Events
  - My Tickets

### Admin Portal
- All Events
- Create Event
- Analytics
- Logout

### Scanner Portal
- Back to Home
- Two scanning mode options:
  - Camera Scanner
  - Manual Entry

---

## 🎫 Ticket Management

### Ticket Type Creation
When creating an event, admins can define multiple ticket types:

**Example - Dandiya Night Event**:
```
Single Ticket
├─ Price: $25
├─ Quantity: 100 available
└─ People Permitted: 1

Couple Package
├─ Price: $45
├─ Quantity: 50 available
└─ People Permitted: 2

Group Ticket (4+ People)
├─ Price: $120
├─ Quantity: 20 available
└─ People Permitted: 4
```

### QR Code Features
- Unique QR code for each ticket type
- Contains ticket ID, event name, ticket type, and price
- Automatically generated when event is created
- Scannable via camera or manual entry
- Validates people permitted count

---

## 🎨 Branding
- **Brand Name**: RAAS DANDIYA EVENT
- **Color Theme**: Purple-Cyan gradient
- **Typography**: Inter font family
- **Design**: Modern glass-morphism with animated backgrounds

---

## 📂 File Structure
```
R.D WEB/
├── index.html          (Main website)
├── admin.html          (Admin portal)
├── scan.html           (Ticket scanner)
├── app.js              (Main app logic)
├── admin.js            (Admin logic)
├── scan.js             (Scanner logic)
└── styles.css          (All styling)
```

---

## 🔐 Security Notes
- Demo login for admin (admin/admin123)
- In production, implement real authentication
- QR codes should be cryptographically signed
- Scanner should verify tickets against backend

---

## 💡 Usage Tips

### For Users:
1. Visit main website to browse events
2. Click on an event to view details
3. Select ticket type and quantity
4. Complete purchase
5. Receive ticket with QR code

### For Admins:
1. Go to admin.html
2. Login with demo credentials
3. Click "Create Event"
4. Fill in all event details
5. Upload professional banner (1200x400px)
6. Add ticket types with pricing and people permitted
7. Submit to create event
8. View analytics from Analytics tab

### For Entry Staff:
1. Open scan.html on device
2. Select "Camera Scanner"
3. Point at ticket QR code
4. System validates and shows people count
5. Check if entry should be allowed
6. Scan next ticket

---

**Version**: 1.0
**Last Updated**: April 22, 2026
