# Architecture Documentation

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER BROWSER                              │
│                  (Frontend Interface)                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   HTML/CSS/JS                         │   │
│  │  - Dashboard        - Guest Management               │   │
│  │  - Room Management  - Booking System                 │   │
│  │  - Payment Tracking - Reports & Analytics            │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/JSON
                         │ (Fetch API)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│            EXPRESS.JS WEB SERVER (Port 5000)                 │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │               MIDDLEWARE STACK                       │   │
│  │  - CORS (Cross-Origin Resource Sharing)            │   │
│  │  - JSON Parser (express.json())                     │   │
│  │  - Static File Server (Frontend)                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                         │                                     │
│                         ▼                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              API ROUTE HANDLERS (40+)               │   │
│  │                                                      │   │
│  │  ├─ Guests Endpoints (5)                            │   │
│  │  ├─ Rooms Endpoints (5)                             │   │
│  │  ├─ Room Types Endpoints (1)                        │   │
│  │  ├─ Bookings Endpoints (5)                          │   │
│  │  ├─ Payments Endpoints (2)                          │   │
│  │  └─ Reports Endpoints (2)                           │   │
│  │                                                      │   │
│  │  Each endpoint includes:                             │   │
│  │  - Input Validation                                  │   │
│  │  - Database Operations                               │   │
│  │  - Error Handling                                    │   │
│  │  - JSON Response                                     │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ SQL Queries
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                 DATABASE LAYER                               │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Query Wrapper Functions (Promise-based)            │   │
│  │  - runQuery()  - Execute INSERT/UPDATE/DELETE       │   │
│  │  - getQuery()  - Fetch single row                    │   │
│  │  - allQuery()  - Fetch multiple rows                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                         │                                     │
│                         ▼                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │      SQLite3 / Oracle Database Driver                │   │
│  │  - Connection management                             │   │
│  │  - Query execution                                   │   │
│  │  - Transaction support                               │   │
│  │  - Error handling                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                         │                                     │
│                         ▼                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         DATABASE FILE / SERVER                       │   │
│  │                                                      │   │
│  │  SQLite Mode:                                        │   │
│  │  - hotel_management.db (single file)                │   │
│  │  - No external setup                                 │   │
│  │  - Perfect for development                           │   │
│  │                                                      │   │
│  │  Oracle Mode:                                        │   │
│  │  - Remote or local Oracle instance                  │   │
│  │  - Enterprise-grade                                  │   │
│  │  - Multi-user support                                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Architecture

```
index.html (Main Page)
    ├── Navigation Sidebar
    │   ├── Logo/Branding
    │   └── Menu Items (6 sections)
    │
    ├── Header
    │   ├── Page Title
    │   └── Current Time
    │
    └── Content Area (7 sections)
        ├── Dashboard
        │   └── 8 Metric Cards
        ├── Guest Management
        │   ├── Add Guest Form
        │   └── Guest Data Table
        ├── Room Management
        │   ├── Add Room Form
        │   └── Room Data Table
        ├── Booking Management
        │   ├── New Booking Form
        │   └── Booking Data Table
        ├── Payment Management
        │   ├── Record Payment Form
        │   └── Payment Data Table
        └── Reports
            ├── Occupancy Report Card
            └── Revenue Report Card

script.js (2000+ lines)
    ├── Utility Functions
    │   ├── showSection()
    │   ├── toggleForms()
    │   ├── formatDate()
    │   └── formatCurrency()
    │
    ├── Dashboard Functions
    │   └── loadDashboardData()
    │
    ├── Guest Management Functions
    │   ├── addGuest()
    │   ├── loadGuests()
    │   └── deleteGuest()
    │
    ├── Room Management Functions
    │   ├── addRoom()
    │   ├── loadRooms()
    │   ├── loadRoomTypes()
    │   └── updateRoomStatus()
    │
    ├── Booking Functions
    │   ├── addBooking()
    │   ├── loadBookings()
    │   ├── loadGuestsForBooking()
    │   └── cancelBooking()
    │
    ├── Payment Functions
    │   └── addPayment()
    │
    └── Report Functions
        └── loadReports()

style.css (1000+ lines)
    ├── Reset & Base Styles
    ├── Container Layout
    ├── Sidebar Styling
    ├── Header Styling
    ├── Section Styling
    ├── Dashboard Grid
    ├── Stat Cards
    ├── Forms & Input Styling
    ├── Tables & Data Display
    ├── Buttons & Interactions
    ├── Status Badges
    ├── Report Cards
    ├── Responsive Design
    └── Scrollbar Styling
```

### Backend Architecture

```
server_sqlite.js (2500+ lines)
    ├── Configuration
    │   ├── Express Setup
    │   ├── Middleware Setup
    │   └── SQLite Connection
    │
    ├── Database Initialization
    │   ├── Table Creation Functions
    │   └── Sample Data Insertion
    │
    ├── Database Helper Functions
    │   ├── runQuery() - INSERT/UPDATE/DELETE
    │   ├── getQuery() - Single row SELECT
    │   └── allQuery() - Multiple rows SELECT
    │
    ├── API Routes & Handlers
    │   │
    │   ├── GUESTS CRUD (6 routes)
    │   │   ├── POST /api/guests
    │   │   ├── GET /api/guests
    │   │   ├── GET /api/guests/:id
    │   │   ├── PUT /api/guests/:id
    │   │   ├── DELETE /api/guests/:id
    │   │   └── Validation Logic
    │   │
    │   ├── ROOMS Management (5 routes)
    │   │   ├── POST /api/rooms
    │   │   ├── GET /api/rooms
    │   │   ├── GET /api/rooms/available/:checkInDate/:checkOutDate
    │   │   ├── PUT /api/rooms/:id/status
    │   │   └── Availability Logic
    │   │
    │   ├── ROOM TYPES (1 route)
    │   │   └── GET /api/room-types
    │   │
    │   ├── BOOKINGS (5 routes)
    │   │   ├── POST /api/bookings
    │   │   ├── GET /api/bookings
    │   │   ├── GET /api/bookings/:id
    │   │   ├── PUT /api/bookings/:id/cancel
    │   │   └── Price Calculation Logic
    │   │
    │   ├── PAYMENTS (2 routes)
    │   │   ├── POST /api/payments
    │   │   └── GET /api/payments/booking/:bookingId
    │   │
    │   └── REPORTS (2 routes)
    │       ├── GET /api/reports/occupancy
    │       └── GET /api/reports/revenue
    │
    ├── Error Handling
    │   ├── Try-catch blocks
    │   ├── Status codes
    │   └── Error messages
    │
    └── Server Startup
        ├── Database initialization
        ├── Port listening
        └── Graceful shutdown
```

## Data Flow Diagrams

### Add Guest Flow
```
Frontend Form Input
    ↓
Validation (Email, Phone)
    ↓
POST /api/guests
    ↓
Backend Validation
    ↓
Check Duplicate Email
    ↓
INSERT into guests table
    ↓
Commit Transaction
    ↓
JSON Response
    ↓
Success Message
    ↓
Refresh Guest List
```

### Create Booking Flow
```
Select Guest & Room
    ↓
Enter Check-in/out Dates
    ↓
Frontend Validation
    ↓
POST /api/bookings
    ↓
Backend Validation
    ↓
Get Room Price
    ↓
Calculate Total (nights × price/night)
    ↓
Check Availability (No Overlaps)
    ↓
INSERT into bookings table
    ↓
Commit Transaction
    ↓
Response with Total Price
    ↓
Success Notification
    ↓
Refresh Booking List
    ↓
Update Dashboard Metrics
```

### Get Reports Flow
```
Frontend Request
    ↓
GET /api/reports/occupancy & /api/reports/revenue
    ↓
Backend Queries
    ├─ COUNT total rooms
    ├─ COUNT occupied rooms
    ├─ SUM revenue
    └─ COUNT bookings
    ↓
Calculate Metrics
    ├─ Available = Total - Occupied
    ├─ Rate = (Occupied/Total) × 100
    └─ Average = Total Revenue / Total Bookings
    ↓
JSON Response
    ↓
Display in Report Cards
    ↓
Update Metrics
```

## Database Schema Relationships

```
room_types
    │
    ├─ (1:N) ─────→ rooms
    │                  │
    │                  ├─ (1:N) ─────→ bookings
    │                  │                  │
    │                  │                  ├─ (1:N) ─────→ payments
    │                  │                  │
    │                  │                  └─ (N:1) ─────→ guests
    │                  │
    │                  └─ (1:N) ─────→ bookings
    │
    └─ room_types has many rooms
```

### Data Integrity Rules
- ✅ Each room must have a room type
- ✅ Each booking must have a guest
- ✅ Each booking must have a room
- ✅ Each payment must have a booking
- ✅ Email must be unique
- ✅ Room number must be unique
- ✅ Check-out date must be after check-in date
- ✅ No overlapping bookings for same room

## Validation Flow

```
Frontend Validation
    ├─ HTML5 form validation
    ├─ Email format check
    ├─ Phone format check
    ├─ Required fields
    └─ Date range validation
        ↓
HTTP POST/PUT
        ↓
Backend Validation
    ├─ Duplicate email check
    ├─ Phone format validation
    ├─ Required fields verification
    ├─ Status enum validation
    ├─ Date validation
    ├─ Availability check
    └─ Price calculation
        ↓
Database Operation
        ↓
Response (Success or Error)
```

## API Response Structure

### Success Response
```json
{
  "message": "Operation successful",
  "data": { /* optional */ }
}
```

### Error Response
```json
{
  "message": "Error description"
}
```

### List Response
```json
[
  { /* item 1 */ },
  { /* item 2 */ }
]
```

## Security Architecture

```
Layers of Protection
    ↓
Input Validation Layer
    ├─ Format validation
    ├─ Type checking
    ├─ Required field verification
    └─ Range validation
    ↓
SQL Injection Prevention
    ├─ Parameterized queries
    ├─ No string concatenation
    └─ Prepared statements
    ↓
CORS Protection
    ├─ Origin whitelisting
    └─ Method restriction
    ↓
Error Handling
    ├─ Generic messages to client
    ├─ Detailed logs to server
    └─ Status code usage
```

## Performance Optimization

### Frontend Optimization
- Lazy loading of sections
- Efficient DOM manipulation
- Event delegation
- CSS optimization
- Asset minimization ready

### Backend Optimization
- Connection pooling (SQLite)
- Query optimization
- Efficient data structures
- Pagination ready
- Caching ready

### Database Optimization
- Indexes on frequently queried fields
- Foreign key relationships
- Proper data types
- Constraint enforcement
- Transaction support

## Scalability Considerations

### Current (SQLite)
- Single file database
- 5-10 concurrent users
- Suitable for development/testing
- Quick data export

### Future (Oracle)
- Network accessible
- 100+ concurrent users
- Enterprise features
- Backup solutions
- Replication support

## Extension Points

### Easy to Add
1. New entity types (maintenance, staff, departments)
2. New reports (custom date ranges, filters)
3. New validation rules
4. New API endpoints
5. Additional fields to existing entities
6. New payment methods
7. Discount/promotion system
8. Multi-location support

### Integration Ready
- API first design
- Standard REST
- JSON format
- Status codes
- Error handling

---

## Technology Decisions

### Why Express.js?
- Lightweight
- Fast
- Large ecosystem
- Easy to learn
- Scalable

### Why SQLite?
- Development: No setup, file-based, portable
- Testing: Easy reset, no dependencies
- Production (Oracle): Enterprise-ready

### Why HTML/CSS/JS?
- No build process needed
- Works in any browser
- Easy to understand
- Quick to modify
- Good performance

---

This architecture is designed for:
✅ Easy maintenance
✅ Quick feature additions
✅ Clear separation of concerns
✅ Good performance
✅ Future scalability
✅ Team collaboration
