// js/hooks.js - Reusable helper functions for AcquX Queue™ v3.1
// This file contains a collection of utility functions used across the application
// for UI notifications, modals, data formatting, and more.

/**
 * --- UI HELPERS ---
 */

/**
 * Displays a toast notification.
 * @param {string} message - The message to display.
 * @param {string} type - 'success', 'error', or 'info'.
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
    };
    toast.className = `fixed bottom-5 right-5 text-white px-6 py-3 rounded-lg shadow-lg text-lg ${colors[type]}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

/**
 * Displays a modal with custom content and a confirmation action.
 * @param {string} contentHTML - The HTML content for the modal body.
 * @param {function} onConfirm - The function to call when the primary action is taken.
 */
function showModal(contentHTML, onConfirm) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-lg w-full mx-4" @click.away="close">
            ${contentHTML}
            <button class="modal-close-btn absolute top-4 right-4 text-gray-500 hover:text-gray-800">&times;</button>
        </div>
    `;

    document.body.appendChild(modal);

    const confirmButton = modal.querySelector('form button[type="submit"]');
    if (confirmButton) {
        confirmButton.addEventListener('click', (e) => {
            e.preventDefault();
            onConfirm();
            modal.remove();
        });
    }

    modal.querySelector('.modal-close-btn').addEventListener('click', () => modal.remove());
}


/**
 * --- FORMATTING HELPERS ---
 */

/**
 * Formats a number as currency (USD).
 * @param {number} amount - The amount to format.
 * @returns {string} The formatted currency string.
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

/**
 * Formats a date string into a more readable format.
 * @param {string} dateString - e.g., "2023-10-27"
 * @returns {string} e.g., "October 27, 2023"
 */
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    // Adjust for timezone offset to prevent off-by-one day errors
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
    return adjustedDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/**
 * Formats a time string into AM/PM format.
 * @param {string} timeString - e.g., "14:30"
 * @returns {string} e.g., "2:30 PM"
 */
function formatTime(timeString) {
    if (!timeString) return '';
    const [hour, minute] = timeString.split(':');
    const h = parseInt(hour, 12);
    const m = parseInt(minute);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${m.toString().padStart(2, '0')} ${ampm}`;
}

/**
 * --- DATE & TIME HELPERS ---
 */

/**
 * Gets the next 7 days for the booking calendar.
 * @returns {Array<object>} An array of date objects.
 */
function getNext7Days() {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        days.push({
            date: date.toISOString().split('T')[0],
            display: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        });
    }
    return days;
}

/**
 * --- PRINTING ---
 */
function printBooking(bookingId) {
    const store = Alpine.store('acqux');
    const business = store.getCurrentBusiness();
    const booking = business.bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const service = business.services.find(s => s.id === booking.serviceId);
    const staff = business.staff.find(s => s.id === booking.staffId);
    const slot = business.slots.find(s => s.id === booking.slotId);

    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Booking Confirmation</title>');
    // Basic styling for the printout
    printWindow.document.write(`
        <style>
            body { font-family: sans-serif; margin: 2rem; }
            .header { text-align: center; margin-bottom: 2rem; }
            .details { border-collapse: collapse; width: 100%; margin-bottom: 2rem; }
            .details th, .details td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .details th { background-color: #f2f2f2; }
            .footer { text-align: center; margin-top: 2rem; font-size: 0.8rem; color: #888; }
        </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write(`<div class="header"><h1>${business.name}</h1><p>Booking Confirmation</p></div>`);
    printWindow.document.write('<table class="details">');
    printWindow.document.write(`<tr><th>Booking ID</th><td>${booking.id}</td></tr>`);
    printWindow.document.write(`<tr><th>Customer</th><td>${booking.customerName}</td></tr>`);
    printWindow.document.write(`<tr><th>Service</th><td>${service.name}</td></tr>`);
    printWindow.document.write(`<tr><th>Date</th><td>${formatDate(slot.day)}</td></tr>`);
    printWindow.document.write(`<tr><th>Time</th><td>${formatTime(slot.start)}</td></tr>`);
    if(staff) printWindow.document.write(`<tr><th>Staff</th><td>${staff.name}</td></tr>`);
    printWindow.document.write(`<tr><th>Price</th><td>${formatCurrency(service.price)}</td></tr>`);
    printWindow.document.write('</table>');
    printWindow.document.write(`<div class="footer"><p>Thank you for booking with ${business.name}.</p></div>`);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}
