# AcquX Queue™ v3.1 - Offline Booking & Queue Management

**Tagline:** “Every screen, one mind.”

AcquX Queue™ is a fully offline, browser-based booking and queue management system designed for small businesses. It provides three distinct roles—Owner, Staff, and Customer—each with its own dashboard, all synced in real-time through your browser's `localStorage`.

This application runs directly from local files (`file://`), requiring no backend, no APIs, and no internet connection to function.

## 🚀 Features

- **100% Offline:** No internet connection required after the initial download.
- **Multi-Business Support:** Manage multiple businesses from a single, offline-capable interface.
- **Role-Based Dashboards:**
    - **Owner Dashboard:** Full control over services, staff, time slots, and business settings. Includes analytics and data export/import.
    - **Staff Portal:** A simplified view for staff to see their schedule and manage assigned bookings.
    - **Customer Flow:** A seamless booking experience for customers, allowing them to book, view, and manage their appointments.
- **Real-Time Sync:** All open dashboards sync instantly through the browser's storage events.
- **Secure Authentication:** A local sign-up and sign-in system to protect your business data.
- **Dark Mode:** A sleek dark mode for comfortable viewing in any lighting condition.
- **Data Portability:** Easily back up and restore your business data with a simple JSON export/import.

## 🛠️ How to Run

1.  **Download:** Download the project files as a ZIP archive.
2.  **Extract:** Unzip the downloaded file to a folder on your computer.
3.  **Run:** Open the `index.html` file in your web browser.

That's it! The application will launch, and you can start by creating a new account.

## 📁 File Structure

```
acqux-queue-v3/
├── index.html          # Main role selector and entry point
├── login.html          # Sign-in page
├── register.html       # Sign-up page
├── admin.html          # Owner's dashboard
├── staff.html          # Staff portal
├── book.html           # Customer booking page
├── mybookings.html     # Customer's appointments page
├── profile.html        # Business profile management page
│
├── js/
│   ├── main.js         # Core application logic and Alpine.js store
│   ├── charts.js       # Chart.js integration for analytics
│   └── hooks.js        # Helper functions (toasts, modals, formatters)
│
├── css/
│   └── tailwind.css    # Stylesheet (with dark mode support)
│
└── assets/
    ├── qr.js           # QR code generation logic
    └── logo.svg        # Application logo
```

## 💾 Data Model

All application data is stored in your browser's `localStorage` under the key `acqux_data`. This includes user accounts, business details, services, staff, bookings, and more, all structured to support multiple businesses.

---

Built with ❤️ using HTML, TailwindCSS, Alpine.js, and Chart.js.
