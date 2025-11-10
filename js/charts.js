// js/charts.js - Chart.js implementation for AcquX Queue™ v3.1
// This file handles the setup and rendering of all charts in the admin dashboard.

function setupCharts() {
    const store = Alpine.store('acqux');
    const business = store.getCurrentBusiness();
    if (!business) return;

    // --- Chart 1: Bookings Last 7 Days ---
    const bookingsChartCtx = document.getElementById('bookingsChart')?.getContext('2d');
    if (bookingsChartCtx) {
        const last7Days = getLast7Days();
        const bookingsData = last7Days.map(day => {
            return business.bookings.filter(b => {
                const slot = business.slots.find(s => s.id === b.slotId);
                return slot && slot.day === day.date;
            }).length;
        });

        new Chart(bookingsChartCtx, {
            type: 'line',
            data: {
                labels: last7Days.map(d => d.display),
                datasets: [{
                    label: 'Bookings',
                    data: bookingsData,
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true,
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    // --- Chart 2: Services Popularity ---
    const servicesChartCtx = document.getElementById('servicesChart')?.getContext('2d');
    if (servicesChartCtx) {
        const serviceCounts = business.services.map(service => {
            const count = business.bookings.filter(b => b.serviceId === service.id).length;
            return { name: service.name, count: count, color: service.color };
        });

        new Chart(servicesChartCtx, {
            type: 'doughnut',
            data: {
                labels: serviceCounts.map(s => s.name),
                datasets: [{
                    label: 'Service Popularity',
                    data: serviceCounts.map(s => s.count),
                    backgroundColor: serviceCounts.map(s => s.color),
                    hoverOffset: 4
                }]
            },
            options: { responsive: true }
        });
    }

    // --- Chart 3: Staff Performance ---
    const staffChartCtx = document.getElementById('staffChart')?.getContext('2d');
    if (staffChartCtx) {
        const staffPerformance = business.staff.map(staff => {
            const count = business.bookings.filter(b => b.staffId === staff.id).length;
            return { name: staff.name, count: count };
        });

        new Chart(staffChartCtx, {
            type: 'bar',
            data: {
                labels: staffPerformance.map(s => s.name),
                datasets: [{
                    label: 'Bookings Handled',
                    data: staffPerformance.map(s => s.count),
                    backgroundColor: 'rgba(16, 185, 129, 0.6)',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
}

// Helper function to get the last 7 days for the chart labels
function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push({
            date: date.toISOString().split('T')[0],
            display: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        });
    }
    return days;
}

// Setup charts on page load if the chart elements exist
document.addEventListener('DOMContentLoaded', () => {
    // A brief delay to ensure Alpine.js store is fully initialized
    setTimeout(setupCharts, 200);
});
