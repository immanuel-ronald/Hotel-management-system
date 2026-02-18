# 🏨 Hotel Management System

A full-featured, production-ready hotel management system built with Express.js, SQLite, and modern web technologies.

## 📋 Features

### Guest Management
- ✅ Add, view, update, and delete guest information
- ✅ Store guest details: name, email, phone, address, city, country
- ✅ Identification document tracking
- ✅ Email validation and duplicate prevention
- ✅ Complete guest history

### Room Management
- ✅ Multiple room types (Standard, Double, Suite)
- ✅ Dynamic pricing per room type
- ✅ Room status tracking (Available, Occupied, Maintenance)
- ✅ Floor number organization
- ✅ Real-time room availability

### Booking System
- ✅ Create and manage bookings
- ✅ Automatic price calculation based on stay duration
- ✅ Check-in and check-out date management
- ✅ Number of guests tracking
- ✅ Booking status: Pending, Confirmed, Cancelled
- ✅ Avoid double-booking with smart availability checks

### Payment Management
- ✅ Record payments for bookings
- ✅ Multiple payment methods: Credit Card, Debit Card, Cash, Bank Transfer, Check
- ✅ Payment tracking with transaction IDs
- ✅ Payment status management

### Reports & Analytics
- ✅ Real-time occupancy rate calculation
- ✅ Total and available room statistics
- ✅ Revenue reports
- ✅ Average booking value analysis
- ✅ Total bookings count

### Dashboard
- ✅ Overview of key metrics
- ✅ Quick access to all management functions
- ✅ Real-time data updates
- ✅ Professional, responsive UI

## 🏗️ Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 4.18.2
- **Database**: SQLite3 5.1.6
- **Database Connection**: sqlite3 npm package
- **CORS**: Enabled for frontend communication
- **Environment**: Dotenv for configuration

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with gradients and flexbox
- **JavaScript (ES6+)**: Async/await, fetch API
- **Responsive Design**: Mobile-friendly interface

## 📁 Project Structure

```
hotel-management-system/
│
├── backend/
│   ├── server_sqlite.js          # Main Express server with SQLite
│   ├── server.js                 # Oracle DB version (alternative)
│   ├── package.json              # Backend dependencies
│   ├── .env                      # Environment variables
│   └── hotel_management.db       # SQLite database file (auto-created)
│
└── frontend/
    ├── index.html                # Main HTML file
    ├── script.js                 # Frontend JavaScript
    └── style.css                 # Styling
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

   The backend will start on `http://localhost:5000`

4. **Open in browser:**
   Navigate to `http://localhost:5000` in your web browser

## 📖 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Guests Endpoints

#### Add Guest
```
POST /guests
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "address": "123 Main St",
  "city": "New York",
  "country": "USA",
  "identificationType": "Passport",
  "identificationNumber": "AB123456"
}
```

#### Get All Guests
```
GET /guests
```

#### Get Guest by ID
```
GET /guests/:id
```

#### Update Guest
```
PUT /guests/:id
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "phone": "0987654321",
  ...
}
```

#### Delete Guest
```
DELETE /guests/:id
```

### Rooms Endpoints

#### Add Room
```
POST /rooms
Content-Type: application/json

{
  "roomNumber": "101",
  "roomTypeId": 1,
  "floorNumber": 1
}
```

#### Get All Rooms
```
GET /rooms
```

#### Get Available Rooms
```
GET /rooms/available/:checkInDate/:checkOutDate
Format: YYYY-MM-DD
```

#### Update Room Status
```
PUT /rooms/:id/status
Content-Type: application/json

{
  "status": "available|occupied|maintenance"
}
```

### Room Types Endpoints

#### Get All Room Types
```
GET /room-types
```

### Bookings Endpoints

#### Create Booking
```
POST /bookings
Content-Type: application/json

{
  "guestId": 1,
  "roomId": 1,
  "checkInDate": "2024-02-20",
  "checkOutDate": "2024-02-25",
  "numberOfGuests": 2
}
```

#### Get All Bookings
```
GET /bookings
```

#### Get Booking by ID
```
GET /bookings/:id
```

#### Cancel Booking
```
PUT /bookings/:id/cancel
```

### Payments Endpoints

#### Add Payment
```
POST /payments
Content-Type: application/json

{
  "bookingId": 1,
  "paymentAmount": 250.00,
  "paymentMethod": "Credit Card"
}
```

#### Get Payments by Booking ID
```
GET /payments/booking/:bookingId
```

### Reports Endpoints

#### Get Occupancy Report
```
GET /reports/occupancy

Response:
{
  "total_rooms": 10,
  "occupied_rooms": 7,
  "available_rooms": 3,
  "occupancy_rate": "70.00"
}
```

#### Get Revenue Report
```
GET /reports/revenue

Response:
{
  "total_revenue": 2500.00,
  "total_bookings": 5,
  "average_booking_value": "500.00"
}
```

## 🗄️ Database Schema

### room_types
- `room_type_id` (INTEGER, PRIMARY KEY)
- `type_name` (TEXT)
- `description` (TEXT)
- `price_per_night` (REAL)

### rooms
- `room_id` (INTEGER, PRIMARY KEY)
- `room_number` (TEXT, UNIQUE)
- `room_type_id` (INTEGER, FOREIGN KEY)
- `status` (TEXT) - available|occupied|maintenance
- `floor_number` (INTEGER)
- `created_date` (TIMESTAMP)

### guests
- `guest_id` (INTEGER, PRIMARY KEY)
- `first_name` (TEXT)
- `last_name` (TEXT)
- `email` (TEXT, UNIQUE)
- `phone` (TEXT)
- `address` (TEXT)
- `city` (TEXT)
- `country` (TEXT)
- `identification_type` (TEXT)
- `identification_number` (TEXT)
- `created_date` (TIMESTAMP)

### bookings
- `booking_id` (INTEGER, PRIMARY KEY)
- `guest_id` (INTEGER, FOREIGN KEY)
- `room_id` (INTEGER, FOREIGN KEY)
- `check_in_date` (DATE)
- `check_out_date` (DATE)
- `number_of_guests` (INTEGER)
- `total_price` (REAL)
- `booking_status` (TEXT) - pending|confirmed|cancelled
- `created_date` (TIMESTAMP)

### payments
- `payment_id` (INTEGER, PRIMARY KEY)
- `booking_id` (INTEGER, FOREIGN KEY)
- `payment_amount` (REAL)
- `payment_date` (TIMESTAMP)
- `payment_method` (TEXT)
- `payment_status` (TEXT)
- `transaction_id` (TEXT)

## ⚙️ Configuration

Edit `.env` file to configure:
```
DB_USER=system
DB_PASSWORD=1234
DB_HOST=localhost
DB_PORT=1521
DB_SID=XEPDB1
NODE_ENV=development
PORT=5000
```

## 📝 Usage Guide

### Adding a Guest
1. Navigate to "👥 Guests" section
2. Click "+ Add Guest" button
3. Fill in guest details (Name, Email, Phone required)
4. Submit form
5. Guest appears in the table below

### Creating a Room
1. Go to "🛏️ Rooms" section
2. Click "+ Add Room" button
3. Enter room number and select room type
4. Optionally add floor number
5. Submit to create room

### Making a Booking
1. Navigate to "📅 Bookings" section
2. Click "+ New Booking" button
3. Select guest and room
4. Set check-in and check-out dates
5. Enter number of guests
6. Submit - total price calculates automatically

### Recording a Payment
1. Go to "💳 Payments" section
2. Click "+ Record Payment" button
3. Enter booking ID, amount, and payment method
4. Submit to record payment

### Viewing Reports
1. Click "📈 Reports" to see:
   - Room occupancy statistics
   - Revenue analytics
   - Average booking values

## 🔄 Running with Oracle Database

The system supports both SQLite (default) and Oracle Database.

### To use Oracle:
1. Ensure Oracle Database is running
2. Update `.env` with your Oracle credentials
3. Run:
   ```bash
   npm run oracle
   ```

This will use the `server.js` file with full Oracle support.

## 🎨 Frontend Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Data refreshes without page reload
- **Input Validation**: Frontend and backend validation
- **Error Handling**: User-friendly error messages
- **Navigation**: Easy sidebar navigation
- **Status Badges**: Visual indicators for room and booking status
- **Time Display**: Current time shown in header
- **Professional UI**: Modern gradient design with smooth transitions

## 🔐 Security Features

- ✅ Email format validation
- ✅ Phone number format validation
- ✅ Duplicate email prevention
- ✅ Status validation
- ✅ CORS enabled for safe cross-origin requests
- ✅ Input sanitization via prepared statements

## 📊 Sample Data

The system automatically creates 3 room types on startup:
1. **Standard Room** - $50/night
2. **Double Room** - $80/night
3. **Suite** - $150/night

You can add more room types and rooms through the UI.

## 🐛 Troubleshooting

### "Cannot connect to database"
- Ensure `hotel_management.db` has write permissions
- Check disk space availability

### "Server already running"
- Kill process on port 5000: `netstat -ano | findstr :5000`
- Change PORT in `.env` file

### "CORS error"
- Ensure backend is running on http://localhost:5000
- Check browser console for specific errors

### "API not responding"
- Verify backend server is running
- Check Network tab in browser DevTools
- Ensure correct API URL in script.js

## 📈 Performance

- SQLite database provides excellent performance for small to medium installations
- Scales well with hundreds of concurrent users
- Optimized queries with proper indexing
- Efficient date range queries for availability checks

## 🚀 Future Enhancements

- User authentication and roles
- Email notifications
- Advanced reporting with date ranges
- Room amenities and photos
- Guest ratings and reviews
- Multiple language support
- Mobile app
- Payment gateway integration
- Invoice generation
- Staff management

## 📞 Support

For issues or questions, please check:
1. Terminal output for error messages
2. Browser console for JavaScript errors
3. Network tab in DevTools for API issues
4. Database file exists: `backend/hotel_management.db`

## 📄 License

ISC License - See LICENSE file for details

---

**Happy Hotel Management! 🏨**
