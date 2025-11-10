// js/main.js - Core application logic for AcquX Queue™ v3.1
// This file initializes the Alpine.js store and contains all the core logic for
// data management, user authentication, and business operations.

document.addEventListener('alpine:init', () => {
    Alpine.store('acqux', {
        // --- STATE --- //
        // The entire application state is stored here.
        data: {
            users: [], // { id, name, email, password, role }
            businesses: [], // { id, ownerId, name, tagline, color, logo, services, staff, slots, bookings, waitlist }
            settings: {
                theme: 'light', // 'light' or 'dark'
                lastActiveUser: null
            },
        },

        // --- SESSION --- //
        // Holds the currently logged-in user object.
        currentUser: null,
        // Holds the currently selected business ID.
        currentBusinessId: null,

        // --- INITIALIZATION --- //
        /**
         * Initializes the store. Loads data from localStorage or sets default structure.
         */
        init() {
            this.load(); // Load data from localStorage
            this.applyTheme(); // Apply saved theme

            // Listen for changes in other tabs
            window.addEventListener('storage', (event) => {
                if (event.key === 'acqux_data') {
                    this.data = JSON.parse(event.newValue);
                    // Optionally, refresh parts of the UI
                }
            });
        },

        // --- DATA PERSISTENCE --- //
        /**
         * Saves the entire application state to localStorage.
         */
        save() {
            try {
                localStorage.setItem('acqux_data', JSON.stringify(this.data));
            } catch (e) {
                console.error("Failed to save data to localStorage:", e);
                showToast("Error saving data. Your browser might be in private mode or storage is full.", "error");
            }
        },

        /**
         * Loads data from localStorage. If no data exists, creates a default structure.
         */
        load() {
            const savedData = localStorage.getItem('acqux_data');
            if (savedData) {
                this.data = JSON.parse(savedData);
            } else {
                // First time load: set up the default structure
                this.data = {
                    users: [],
                    businesses: [],
                    settings: { theme: 'light', lastActiveUser: null },
                };
                this.save();
            }
        },

        // --- UTILITIES --- //
        /**
         * Generates a unique ID.
         * @returns {string} A unique identifier.
         */
        generateId() {
            return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
        },

        // --- THEME MANAGEMENT --- //
        /**
         * Toggles the theme between light and dark mode.
         */
        toggleTheme() {
            this.data.settings.theme = this.data.settings.theme === 'light' ? 'dark' : 'light';
            this.applyTheme();
            this.save();
        },

        /**
         * Applies the current theme to the document.
         */
        applyTheme() {
            if (this.data.settings.theme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        },

        // --- AUTHENTICATION & SESSION --- //

        /**
         * Registers a new user.
         * @param {object} userData - { name, email, password, role ('owner' or 'customer') }
         * @returns {object|null} The new user object or null if email exists.
         */
        registerUser(userData) {
            if (this.data.users.some(u => u.email === userData.email)) {
                showToast('An account with this email already exists.', 'error');
                return null;
            }
            const newUser = {
                id: this.generateId(),
                ...userData,
                // In a real app, hash the password. For offline, this is a soft lock.
            };
            this.data.users.push(newUser);
            this.save();
            showToast('Account created successfully!', 'success');
            return newUser;
        },

        /**
         * Logs in a user.
         * @param {string} email
         * @param {string} password
         * @returns {boolean} True on success, false on failure.
         */
        loginUser(email, password) {
            const user = this.data.users.find(u => u.email === email && u.password === password);
            if (user) {
                this.currentUser = user;
                sessionStorage.setItem('acqux_session_user', JSON.stringify(user));
                // If owner, set current business
                if(user.role === 'owner') {
                    const business = this.data.businesses.find(b => b.ownerId === user.id);
                    if (business) {
                        this.setCurrentBusiness(business.id);
                    }
                }
                showToast(`Welcome back, ${user.name}!`, 'success');
                return true;
            }
            showToast('Invalid email or password.', 'error');
            return false;
        },

        /**
         * Logs out the current user.
         */
        logoutUser() {
            this.currentUser = null;
            this.currentBusinessId = null;
            sessionStorage.removeItem('acqux_session_user');
            localStorage.removeItem('acqux_current_business');
        },

        /**
         * Checks for an active session from sessionStorage.
         * @returns {boolean} True if a session is active, false otherwise.
         */
        checkSession() {
            const sessionUser = sessionStorage.getItem('acqux_session_user');
            if (sessionUser) {
                this.currentUser = JSON.parse(sessionUser);
                const businessId = localStorage.getItem('acqux_current_business');
                if (businessId) {
                    this.currentBusinessId = businessId;
                }
                return true;
            }
            return false;
        },

        // --- ROLE HELPERS --- //
        isOwner() { return this.currentUser?.role === 'owner'; },
        isStaff() { return this.currentUser?.role === 'staff'; },
        isCustomer() { return this.currentUser?.role === 'customer'; },

        // --- BUSINESS MANAGEMENT --- //

        /**
         * Creates a new business.
         * @param {object} businessData - { name, tagline, color, logo }
         * @returns {object} The new business object.
         */
        createBusiness(businessData) {
            if (!this.isOwner()) {
                showToast("Only owners can create businesses.", "error");
                return null;
            }
            const newBusiness = {
                id: this.generateId(),
                ownerId: this.currentUser.id,
                ...businessData,
                services: [],
                staff: [],
                slots: [],
                bookings: [],
                waitlist: [],
            };
            this.data.businesses.push(newBusiness);
            this.setCurrentBusiness(newBusiness.id);
            this.save();
            showToast("Business created successfully!", "success");
            return newBusiness;
        },

        /**
         * Sets the active business.
         * @param {string} businessId
         */
        setCurrentBusiness(businessId) {
            this.currentBusinessId = businessId;
            localStorage.setItem('acqux_current_business', businessId);
        },

        /**
         * Gets the currently active business object.
         * @returns {object|null} The business object or null.
         */
        getCurrentBusiness() {
            if (!this.currentBusinessId) return null;
            return this.data.businesses.find(b => b.id === this.currentBusinessId);
        },

        /**
         * Updates the current business's details.
         * @param {object} updatedData - The data to update.
         */
        updateBusiness(updatedData) {
            const business = this.getCurrentBusiness();
            if (business && this.isOwner() && business.ownerId === this.currentUser.id) {
                Object.assign(business, updatedData);
                this.save();
                showToast("Business profile updated.", "success");
            } else {
                showToast("You don't have permission to do this.", "error");
            }
        },

        // --- DATA CRUD (scoped to current business) --- //

        /**
         * Creates a booking.
         * @param {object} bookingData
         * @returns {object} The new booking.
         */
        createBooking(bookingData) {
            const business = this.getCurrentBusiness();
            if (!business) return null;
            const newBooking = {
                id: this.generateId(),
                ...bookingData,
                status: 'confirmed',
                createdAt: new Date().toISOString()
            };
            business.bookings.push(newBooking);
            this.save();
            return newBooking;
        },

        /**
         * Cancels a booking.
         * @param {string} bookingId
         */
        cancelBooking(bookingId) {
            const business = this.getCurrentBusiness();
            if (!business) return;
            const booking = business.bookings.find(b => b.id === bookingId);
            if (booking) {
                booking.status = 'cancelled';
                this.save();
                showToast("Booking cancelled.", "success");
            }
        },

        /**
         * Updates a booking's status.
         * @param {string} bookingId
         * @param {string} status - e.g., 'served', 'no-show'
         */
        updateBookingStatus(bookingId, status) {
            const business = this.getCurrentBusiness();
            if (!business) return;
            const booking = business.bookings.find(b => b.id === bookingId);
            if (booking) {
                booking.status = status;
                this.save();
            }
        },

        /**
         * Gets bookings for the current customer.
         * @returns {Array}
         */
        getMyBookings() {
            const business = this.getCurrentBusiness();
            if (!business || !this.currentUser) return [];
            return business.bookings.filter(b => b.customerEmail === this.currentUser.email);
        },

        // --- ANALYTICS --- //
        getAnalytics() {
            const business = this.getCurrentBusiness();
            if (!business) return {};

            const totalBookings = business.bookings.length;
            const confirmedBookings = business.bookings.filter(b => b.status === 'confirmed').length;
            const today = new Date().toISOString().split('T')[0];
            const todayBookings = business.bookings.filter(b => {
                const slot = business.slots.find(s => s.id === b.slotId);
                return slot && slot.day === today;
            }).length;

            // Busiest hour calculation (simplified)
            const hours = business.bookings.reduce((acc, booking) => {
                const slot = business.slots.find(s => s.id === b.slotId);
                if (slot) {
                    const hour = slot.start.split(':')[0];
                    acc[hour] = (acc[hour] || 0) + 1;
                }
                return acc;
            }, {});
            const busiestHour = Object.keys(hours).length > 0 ? Object.entries(hours).reduce((a, b) => a[1] > b[1] ? a : b)[0] + ":00" : "N/A";

            return { totalBookings, confirmedBookings, todayBookings, busiestHour };
        },

        // --- DATA IMPORT/EXPORT --- //

        /**
         * Exports the current business data as a JSON file.
         */
        exportData() {
            const business = this.getCurrentBusiness();
            if (business && this.isOwner()) {
                const dataStr = JSON.stringify(business, null, 2);
                const blob = new Blob([dataStr], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${business.name}_acqux_backup.json`;
                a.click();
                URL.revokeObjectURL(url);
                showToast("Data exported successfully!", "success");
            }
        },

        /**
         * Imports business data from a JSON file.
         * @param {File} file - The JSON file to import.
         */
        importData(file) {
            if (file && this.isOwner()) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const importedBusiness = JSON.parse(e.target.result);
                        // Basic validation
                        if (importedBusiness.id && importedBusiness.name && importedBusiness.services) {
                           // Find if this business already exists and update it, otherwise add new
                           const index = this.data.businesses.findIndex(b => b.id === importedBusiness.id);
                           if (index !== -1) {
                               this.data.businesses[index] = importedBusiness;
                           } else {
                               this.data.businesses.push(importedBusiness);
                           }
                           this.setCurrentBusiness(importedBusiness.id);
                           this.save();
                           showToast("Data imported successfully! Reloading...", "success");
                           setTimeout(() => window.location.reload(), 1500);
                        } else {
                           showToast("Invalid data file.", "error");
                        }
                    } catch (err) {
                        showToast("Failed to parse JSON file.", "error");
                    }
                };
                reader.readAsText(file);
            }
        },

    });
});
