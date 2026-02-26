# Innomate Web Application - Frontend Structure

## Project Overview

This document outlines the frontend folder structure and routing setup for the Innomate Web Application. The structure is designed to mirror the mobile app functionality for a consistent cross-platform experience.

---

## Folder Structure

```
apps/web/src/
├── assets/                    # Static assets (images, icons, fonts)
├── components/               # Reusable components
│   ├── common/              # Common UI components
│   │   ├── LoadingScreen.jsx
│   │   └── index.js
│   ├── layout/              # Layout components
│   │   ├── Header.jsx
│   │   ├── Header.css
│   │   ├── Sidebar.jsx
│   │   ├── Sidebar.css
│   │   └── index.js
│   ├── ui/                  # Basic UI components (buttons, inputs, etc.)
│   ├── forms/               # Form components
│   └── devices/             # Device-specific components
├── hooks/                   # Custom React hooks
│   ├── useAuth.js
│   ├── useDevices.js
│   └── index.js
├── layouts/                 # Page layouts
│   ├── MainLayout.jsx       # Authenticated pages layout
│   ├── MainLayout.css
│   ├── AuthLayout.jsx       # Auth pages layout
│   ├── AuthLayout.css
│   └── index.js
├── pages/                   # Page components
│   ├── auth/               # Authentication pages
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── ResetPassword.jsx
│   │   ├── OTPVerification.jsx
│   │   ├── Auth.css
│   │   └── index.js
│   ├── home/               # Home page
│   ├── dashboard/          # Dashboard page
│   ├── devices/            # Device management pages
│   ├── hierarchy/          # Hierarchy management pages
│   ├── statistics/         # Statistics page
│   ├── analytics/          # Analytics page
│   ├── settings/           # Settings page
│   ├── profile/            # Profile page
│   ├── switches/           # Switches control page
│   ├── smartPanel/         # Smart panel page
│   ├── schedules/          # Schedules management
│   ├── help/               # Help & support page
│   ├── errors/             # Error pages (404, etc.)
│   └── index.js
├── routes/                  # Routing configuration
│   ├── RouterStack.jsx      # Main router with auth logic
│   ├── OpenStack.jsx        # Public routes (login, register)
│   ├── LoggedInStack.jsx    # Protected routes
│   ├── routePaths.js        # Route path constants
│   └── index.js
├── services/                # API services
│   ├── api.js              # Base API configuration
│   ├── authService.js      # Auth API calls
│   ├── deviceService.js    # Device API calls
│   └── index.js
├── utils/                   # Utility functions
│   └── storageAdapter.js
├── App.jsx                  # Main App component
├── App.css                  # Global styles
├── constant.js              # App constants
├── firebase.js              # Firebase configuration
├── index.css                # Base CSS
└── main.jsx                 # Entry point
```

---

## Route Configuration

### Public Routes (OpenStack)
These routes are accessible without authentication:

| Route Path | Component | Description |
|------------|-----------|-------------|
| `/` | Login | User login page |
| `/register` | Register | User registration page |
| `/forgot-password` | ForgotPassword | Password recovery |
| `/reset-password` | ResetPassword | Set new password |
| `/otp-verification` | OTPVerification | OTP verification |

### Protected Routes (LoggedInStack)
These routes require authentication:

| Route Path | Component | Description |
|------------|-----------|-------------|
| `/home` | Home | Main home page |
| `/dashboard` | Dashboard | Analytics dashboard |
| `/devices` | Devices | Device list |
| `/devices/:deviceId` | DeviceDetails | Single device view |
| `/devices/:deviceId/analytics` | DeviceAnalytics | Device analytics |
| `/devices/:deviceId/settings` | DeviceSettings | Device settings |
| `/unlinked-devices` | UnlinkedDevices | Unlinked devices |
| `/add-title` | AddTitle | Add hierarchy title |
| `/add-field` | AddField | Add hierarchy field |
| `/add-field-data` | AddFieldData | Add field data |
| `/hierarchy` | Hierarchy | Hierarchy management |
| `/compartment` | Compartment | Compartment view |
| `/statistics` | Statistics | Statistics page |
| `/analytics` | Analytics | Analytics page |
| `/settings` | Settings | App settings |
| `/profile` | Profile | User profile |
| `/switches` | Switches | Switch controls |
| `/smart-panel` | SmartPanel | Smart panel |
| `/schedules` | Schedules | Schedule management |
| `/help` | Help | Help & support |

---

## What Has Been Completed ✅

### 1. Folder Structure
- [x] Created organized folder structure for scalability
- [x] Set up component organization (common, layout, ui, forms, devices)
- [x] Created pages folder with feature-based organization
- [x] Set up services for API calls
- [x] Created custom hooks folder
- [x] Set up layouts for different page types

### 2. Routing Setup
- [x] Installed react-router-dom and react-hot-toast
- [x] Created RouterStack with authentication logic
- [x] Created OpenStack for public routes
- [x] Created LoggedInStack for protected routes
- [x] Created centralized route paths configuration
- [x] Implemented MainLayout with Sidebar and Header

### 3. Authentication Pages
- [x] Login page with form
- [x] Register page with form
- [x] Forgot Password page
- [x] Reset Password page
- [x] OTP Verification page

### 4. Core Components
- [x] Sidebar navigation component
- [x] Header component with page title
- [x] Loading screen component
- [x] Auth layout component
- [x] Main layout component

### 5. Placeholder Pages (Structure Ready)
- [x] Home page with quick stats
- [x] Dashboard page
- [x] Devices list page
- [x] Device details, analytics, settings pages
- [x] Hierarchy management pages
- [x] Statistics page
- [x] Analytics page
- [x] Settings page
- [x] Profile page
- [x] Switches page
- [x] Smart Panel page
- [x] Schedules page
- [x] Help page
- [x] 404 Not Found page

### 6. Services & Hooks
- [x] Base API service with auth interceptor
- [x] Auth service with login, register, etc.
- [x] Device service for device operations
- [x] useAuth hook for authentication
- [x] useDevices hook for device management

---

## What Needs to Be Implemented 📋

### High Priority

#### 1. Authentication Integration
- [ ] Connect Login page to actual API
- [ ] Connect Register page to actual API
- [ ] Implement password reset flow
- [ ] Implement OTP verification
- [ ] Add token refresh logic
- [ ] Add session management

#### 2. Device Management (From Mobile App)
- [ ] Device card component
- [ ] Device list with filtering
- [ ] Device detail view
- [ ] Device control (on/off, dimming, etc.)
- [ ] Device pairing flow
- [ ] Wi-Fi configuration
- [ ] Firmware update handling

#### 3. Hierarchy System (From Mobile App)
- [ ] Location hierarchy tree view
- [ ] Add/Edit/Delete hierarchy levels
- [ ] Drag-and-drop reordering
- [ ] Compartment management
- [ ] Floor/Room/Zone organization

#### 4. Schedule Management (From Mobile App)
- [ ] Schedule list view
- [ ] Add/Edit schedule form
- [ ] Weekly schedule grid
- [ ] Timer controls
- [ ] Energy saving schedules

### Medium Priority

#### 5. Analytics & Statistics
- [ ] Energy consumption charts
- [ ] Device usage charts
- [ ] Historical data views
- [ ] Export reports
- [ ] Real-time monitoring

#### 6. Smart Panel Features
- [ ] Panel device controls
- [ ] Switch bank management
- [ ] Group controls
- [ ] Scene management

#### 7. User Management
- [ ] Profile editing
- [ ] Password change
- [ ] Account settings
- [ ] Notification preferences

### Lower Priority

#### 8. UI Components (Port from Desktop/Mobile)
- [ ] DeviceCard component
- [ ] BarChart component
- [ ] LineGraph component
- [ ] Accordion component
- [ ] Modal/Popup components
- [ ] DatePicker component
- [ ] TimePicker component
- [ ] Custom dropdown component

#### 9. WebSocket Integration
- [ ] Real-time device status
- [ ] Live notifications
- [ ] Connection status indicator

#### 10. Additional Features
- [ ] Push notifications
- [ ] Dark mode theme
- [ ] Internationalization (i18n)
- [ ] Accessibility improvements
- [ ] PWA support

---

## Development Guidelines

### Component Creation
```jsx
// Use this structure for new components
import './ComponentName.css';

const ComponentName = ({ prop1, prop2 }) => {
  return (
    <div className="component-name">
      {/* Component content */}
    </div>
  );
};

export default ComponentName;
```

### Adding New Routes
1. Add route path to `routePaths.js`
2. Create page component in appropriate folder
3. Add route to `OpenStack.jsx` or `LoggedInStack.jsx`
4. Update this documentation

### API Integration
1. Add API calls to appropriate service file
2. Create/update custom hook for state management
3. Use service in page component

---

## Cross-Platform Consistency

To maintain consistency with mobile and desktop apps:

1. **Shared Packages**: Use `@repo/storage`, `@innomate/theme` from packages
2. **Redux Store**: Use shared Redux slices from `packages/shared`
3. **API Endpoints**: Use same API structure as mobile/desktop
4. **UI/UX**: Follow same design patterns and user flows

---

## Running the Application

```bash
# From the web app directory
cd apps/web

# Install dependencies (if not already)
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The application will be available at `http://localhost:3000`

---

## File Quick Reference

| Need to... | File Location |
|------------|---------------|
| Add a new route | `src/routes/routePaths.js` |
| Add auth route | `src/routes/OpenStack.jsx` |
| Add protected route | `src/routes/LoggedInStack.jsx` |
| Add API call | `src/services/` |
| Add custom hook | `src/hooks/` |
| Add common component | `src/components/common/` |
| Add page | `src/pages/[feature]/` |
| Modify sidebar menu | `src/components/layout/Sidebar.jsx` |

---

*Last Updated: February 13, 2026*
