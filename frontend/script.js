const API_URL = "http://localhost:5000/api";

// ✅ UTILITY FUNCTIONS
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
}

function showDashboard() {
    document.getElementById('dashboardSection').classList.add('active');
    document.querySelectorAll('.section').forEach(s => {
        if (s.id !== 'dashboardSection') s.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('a[onclick="showDashboard()"]').classList.add('active');
    loadDashboardData();
}

function showGuests() {
    document.getElementById('guestsSection').classList.add('active');
    document.querySelectorAll('.section').forEach(s => {
        if (s.id !== 'guestsSection') s.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('a[onclick="showGuests()"]').classList.add('active');
    document.getElementById('pageTitle').textContent = 'Guest Management';
    loadGuests();
}

function showRooms() {
    document.getElementById('roomsSection').classList.add('active');
    document.querySelectorAll('.section').forEach(s => {
        if (s.id !== 'roomsSection') s.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('a[onclick="showRooms()"]').classList.add('active');
    document.getElementById('pageTitle').textContent = 'Room Management';
    loadRooms();
    loadRoomTypes();
}

function showBookings() {
    document.getElementById('bookingsSection').classList.add('active');
    document.querySelectorAll('.section').forEach(s => {
        if (s.id !== 'bookingsSection') s.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('a[onclick="showBookings()"]').classList.add('active');
    document.getElementById('pageTitle').textContent = 'Booking Management';
    loadBookings();
    loadGuestsForBooking();
    loadRoomsForBooking();
}

function showPayments() {
    document.getElementById('paymentsSection').classList.add('active');
    document.querySelectorAll('.section').forEach(s => {
        if (s.id !== 'paymentsSection') s.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('a[onclick="showPayments()"]').classList.add('active');
    document.getElementById('pageTitle').textContent = 'Payment Management';
    loadPayments();
}

function showReports() {
    document.getElementById('reportsSection').classList.add('active');
    document.querySelectorAll('.section').forEach(s => {
        if (s.id !== 'reportsSection') s.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('a[onclick="showReports()"]').classList.add('active');
    document.getElementById('pageTitle').textContent = 'Reports & Analytics';
    loadReports();
}

// Toggle form visibility
function toggleGuestForm() {
    document.getElementById('guestForm').classList.toggle('hidden');
}

function toggleRoomForm() {
    document.getElementById('roomForm').classList.toggle('hidden');
}

function toggleBookingForm() {
    document.getElementById('bookingForm').classList.toggle('hidden');
}

function togglePaymentForm() {
    document.getElementById('paymentForm').classList.toggle('hidden');
}

function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatCurrency(amount) {
    const num = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(num);
}

// Update current time
function updateTime() {
    const now = new Date();
    document.getElementById('currentTime').textContent = now.toLocaleString();
}
setInterval(updateTime, 1000);
updateTime();

// ✅ DASHBOARD FUNCTIONS
async function loadDashboardData() {
    try {
        const [occupancyRes, revenueRes, guestsRes, bookingsRes, roomsRes] = await Promise.all([
            fetch(`${API_URL}/reports/occupancy`),
            fetch(`${API_URL}/reports/revenue`),
            fetch(`${API_URL}/guests`),
            fetch(`${API_URL}/bookings`),
            fetch(`${API_URL}/rooms`)
        ]);

        const occupancy = await occupancyRes.json();
        const revenue = await revenueRes.json();
        const guests = await guestsRes.json();
        const bookings = await bookingsRes.json();
        const rooms = await roomsRes.json();

        document.getElementById('totalRooms').textContent = occupancy.total_rooms || 0;
        document.getElementById('occupiedRooms').textContent = occupancy.occupied_rooms || 0;
        document.getElementById('availableRooms').textContent = occupancy.available_rooms || 0;
        document.getElementById('occupancyRate').textContent = occupancy.occupancy_rate || '0%';
        document.getElementById('totalRevenue').textContent = formatCurrency(revenue.total_revenue);
        document.getElementById('totalBookings').textContent = bookings.length || 0;
        document.getElementById('totalGuests').textContent = guests.length || 0;
        document.getElementById('avgBookingValue').textContent = formatCurrency(revenue.average_booking_value);
    } catch (err) {
        console.error('Error loading dashboard data:', err);
    }
}

// ✅ GUEST FUNCTIONS
async function addGuest(e) {
    e.preventDefault();

    const guestData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        country: document.getElementById('country').value,
        identificationType: document.getElementById('identificationType').value,
        identificationNumber: document.getElementById('identificationNumber').value
    };

    try {
        const response = await fetch(`${API_URL}/guests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(guestData)
        });

        const result = await response.json();
        const messageEl = document.getElementById('guestMessage');

        if (response.ok) {
            messageEl.className = 'message success';
            messageEl.textContent = '✅ ' + result.message;
            document.querySelector('#guestForm form').reset();
            setTimeout(() => {
                toggleGuestForm();
                loadGuests();
            }, 1500);
        } else {
            messageEl.className = 'message error';
            messageEl.textContent = '❌ ' + result.message;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('guestMessage').textContent = '❌ Failed to add guest';
    }
}

async function loadGuests() {
    try {
        const response = await fetch(`${API_URL}/guests`);
        const guests = await response.json();
        const tbody = document.querySelector('#guestTable tbody');
        
        tbody.innerHTML = guests.map(guest => `
            <tr>
                <td>${guest.guest_id}</td>
                <td>${guest.first_name} ${guest.last_name}</td>
                <td>${guest.email || '-'}</td>
                <td>${guest.phone || '-'}</td>
                <td>${guest.city || '-'}</td>
                <td>${guest.country || '-'}</td>
                <td>
                    <button class="btn btn-small btn-danger" onclick="deleteGuest(${guest.guest_id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading guests:', err);
        document.querySelector('#guestTable tbody').innerHTML = '<tr><td colspan="7" class="text-center">Error loading guests</td></tr>';
    }
}

async function deleteGuest(id) {
    if (!confirm('Are you sure you want to delete this guest?')) return;
    
    try {
        const response = await fetch(`${API_URL}/guests/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadGuests();
        } else {
            alert('Failed to delete guest');
        }
    } catch (err) {
        console.error('Error:', err);
        alert('Error deleting guest');
    }
}

// ✅ ROOM FUNCTIONS
async function loadRoomTypes() {
    try {
        const response = await fetch(`${API_URL}/room-types`);
        const roomTypes = await response.json();
        const select = document.getElementById('roomTypeId');
        
        select.innerHTML = '<option value="">Select Room Type</option>' + 
            roomTypes.map(type => `<option value="${type.room_type_id}">${type.type_name} - ${formatCurrency(type.price_per_night)}/night</option>`).join('');
    } catch (err) {
        console.error('Error loading room types:', err);
    }
}

async function addRoom(e) {
    e.preventDefault();

    const roomData = {
        roomNumber: document.getElementById('roomNumber').value,
        roomTypeId: parseInt(document.getElementById('roomTypeId').value),
        floorNumber: parseInt(document.getElementById('floorNumber').value) || null
    };

    try {
        const response = await fetch(`${API_URL}/rooms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(roomData)
        });

        const result = await response.json();
        const messageEl = document.getElementById('roomMessage');

        if (response.ok) {
            messageEl.className = 'message success';
            messageEl.textContent = '✅ ' + result.message;
            document.querySelector('#roomForm form').reset();
            setTimeout(() => {
                toggleRoomForm();
                loadRooms();
            }, 1500);
        } else {
            messageEl.className = 'message error';
            messageEl.textContent = '❌ ' + result.message;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('roomMessage').textContent = '❌ Failed to add room';
    }
}

async function loadRooms() {
    try {
        const response = await fetch(`${API_URL}/rooms`);
        const rooms = await response.json();
        const tbody = document.querySelector('#roomTable tbody');
        
        tbody.innerHTML = rooms.map(room => `
            <tr>
                <td>${room.room_id}</td>
                <td>${room.room_number}</td>
                <td>${room.type_name}</td>
                <td>${room.floor_number || '-'}</td>
                <td>${formatCurrency(room.price_per_night)}</td>
                <td><span class="status-badge status-${room.status}">${room.status.toUpperCase()}</span></td>
                <td>
                    <button class="btn btn-small btn-info" onclick="updateRoomStatus(${room.room_id})">Update Status</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading rooms:', err);
        document.querySelector('#roomTable tbody').innerHTML = '<tr><td colspan="7" class="text-center">Error loading rooms</td></tr>';
    }
}

async function updateRoomStatus(roomId) {
    const status = prompt('Enter new status (available/occupied/maintenance):');
    if (!status) return;

    try {
        const response = await fetch(`${API_URL}/rooms/${roomId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            loadRooms();
        } else {
            alert('Failed to update room status');
        }
    } catch (err) {
        console.error('Error:', err);
        alert('Error updating room status');
    }
}

async function loadRoomsForBooking() {
    try {
        const response = await fetch(`${API_URL}/rooms`);
        const rooms = await response.json();
        const select = document.getElementById('bookingRoomId');
        
        select.innerHTML = '<option value="">Select Room</option>' + 
            rooms.map(room => `<option value="${room.room_id}">Room ${room.room_number} - ${room.type_name} (${formatCurrency(room.price_per_night)}/night)</option>`).join('');
    } catch (err) {
        console.error('Error loading rooms:', err);
    }
}

// ✅ BOOKING FUNCTIONS
async function addBooking(e) {
    e.preventDefault();

    const bookingData = {
        guestId: parseInt(document.getElementById('bookingGuestId').value),
        roomId: parseInt(document.getElementById('bookingRoomId').value),
        checkInDate: document.getElementById('bookingCheckIn').value,
        checkOutDate: document.getElementById('bookingCheckOut').value,
        numberOfGuests: parseInt(document.getElementById('bookingNumGuests').value)
    };

    try {
        const response = await fetch(`${API_URL}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();
        const messageEl = document.getElementById('bookingMessage');

        if (response.ok) {
            messageEl.className = 'message success';
            messageEl.textContent = `✅ ${result.message} - Total: ${formatCurrency(result.totalPrice)}`;
            document.querySelector('#bookingForm form').reset();
            setTimeout(() => {
                toggleBookingForm();
                loadBookings();
                loadRooms();
                loadDashboardData();
            }, 1500);
        } else {
            messageEl.className = 'message error';
            messageEl.textContent = '❌ ' + result.message;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('bookingMessage').textContent = '❌ Failed to create booking';
    }
}

async function loadBookings() {
    try {
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();
        const tbody = document.querySelector('#bookingTable tbody');
        
        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.booking_id}</td>
                <td>${booking.guest_name}</td>
                <td>${booking.room_number}</td>
                <td>${formatDate(booking.check_in_date)}</td>
                <td>${formatDate(booking.check_out_date)}</td>
                <td>${formatCurrency(booking.total_price)}</td>
                <td><span class="status-badge status-${booking.booking_status}">${booking.booking_status.toUpperCase()}</span></td>
                <td>
                    ${booking.booking_status !== 'cancelled' ? `<button class="btn btn-small btn-danger" onclick="cancelBooking(${booking.booking_id})">Cancel</button>` : '-'}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading bookings:', err);
        document.querySelector('#bookingTable tbody').innerHTML = '<tr><td colspan="8" class="text-center">Error loading bookings</td></tr>';
    }
}

async function loadGuestsForBooking() {
    try {
        const response = await fetch(`${API_URL}/guests`);
        const guests = await response.json();
        const select = document.getElementById('bookingGuestId');
        
        select.innerHTML = '<option value="">Select Guest</option>' + 
            guests.map(guest => `<option value="${guest.guest_id}">${guest.first_name} ${guest.last_name} (${guest.email})</option>`).join('');
    } catch (err) {
        console.error('Error loading guests:', err);
    }
}

async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, { method: 'PUT' });
        if (response.ok) {
            loadBookings();
            loadRooms();
            loadDashboardData();
        } else {
            alert('Failed to cancel booking');
        }
    } catch (err) {
        console.error('Error:', err);
        alert('Error cancelling booking');
    }
}

// ✅ PAYMENT FUNCTIONS
async function loadPayments() {
    try {
        const response = await fetch(`${API_URL}/payments`);
        if (!response.ok) {
            throw new Error('Failed to load payments');
        }
        const payments = await response.json();
        const tbody = document.querySelector('#paymentTable tbody');
        
        if (!payments || payments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No payments recorded yet</td></tr>';
            return;
        }
        
        tbody.innerHTML = payments.map(payment => `
            <tr>
                <td>${payment.payment_id}</td>
                <td>${payment.booking_id}</td>
                <td>${formatCurrency(payment.payment_amount)}</td>
                <td>${payment.payment_method}</td>
                <td>${formatDate(payment.payment_date)}</td>
                <td><span class="status-badge status-${payment.payment_status}">${payment.payment_status.toUpperCase()}</span></td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading payments:', err);
        document.querySelector('#paymentTable tbody').innerHTML = '<tr><td colspan="6" class="text-center">Error loading payments</td></tr>';
    }
}

async function addPayment(e) {
    e.preventDefault();

    const paymentData = {
        bookingId: parseInt(document.getElementById('paymentBookingId').value),
        paymentAmount: parseFloat(document.getElementById('paymentAmount').value),
        paymentMethod: document.getElementById('paymentMethod').value
    };

    try {
        const response = await fetch(`${API_URL}/payments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentData)
        });

        const result = await response.json();
        const messageEl = document.getElementById('paymentMessage');

        if (response.ok) {
            messageEl.className = 'message success';
            messageEl.textContent = '✅ ' + result.message;
            document.querySelector('#paymentForm form').reset();
            setTimeout(() => {
                togglePaymentForm();
                loadPayments();
                loadDashboardData();
                loadReports();
            }, 1500);
        } else {
            messageEl.className = 'message error';
            messageEl.textContent = '❌ ' + result.message;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('paymentMessage').textContent = '❌ Failed to record payment';
    }
}

// ✅ REPORTS FUNCTIONS
async function loadReports() {
    try {
        const [occupancyRes, revenueRes] = await Promise.all([
            fetch(`${API_URL}/reports/occupancy`),
            fetch(`${API_URL}/reports/revenue`)
        ]);

        const occupancy = await occupancyRes.json();
        const revenue = await revenueRes.json();

        document.getElementById('reportTotalRooms').textContent = occupancy.total_rooms || 0;
        document.getElementById('reportOccupied').textContent = occupancy.occupied_rooms || 0;
        document.getElementById('reportAvailable').textContent = occupancy.available_rooms || 0;
        document.getElementById('reportOccupancyRate').textContent = occupancy.occupancy_rate || '0%';
        document.getElementById('reportTotalRevenue').textContent = formatCurrency(revenue.total_revenue);
        document.getElementById('reportTotalBookings').textContent = revenue.total_bookings || 0;
        document.getElementById('reportAvgValue').textContent = formatCurrency(revenue.average_booking_value);
    } catch (err) {
        console.error('Error loading reports:', err);
    }
}

// ✅ Initialize dashboard on page load
window.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});
