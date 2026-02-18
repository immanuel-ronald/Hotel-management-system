# Quick Start Guide - Hotel Management System

## ⚡ 5-Minute Setup

### Step 1: Open Terminal
Open PowerShell and navigate to the project:
```powershell
cd "C:\Users\Immanuel Ronald\OneDrive\Desktop\hotel-management-system\backend"
```

### Step 2: Install Dependencies
```powershell
npm install
```

### Step 3: Start Server
```powershell
npm start
```

You should see:
```
🏨 Hotel Management System Server running on http://localhost:5000
✅ Connected to SQLite Database
✅ room_types table ready
...
```

### Step 4: Open Browser
Go to: `http://localhost:5000`

## 🎯 First Steps to Try

### 1. View Dashboard
- The Dashboard loads automatically
- See total rooms, occupancy rate, and revenue stats

### 2. Add Your First Guest
1. Click **👥 Guests** in sidebar
2. Click **+ Add Guest** button
3. Fill in:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Phone: 1234567890
4. Click **Add Guest**
5. Guest appears in the table below

### 3. Create Rooms
1. Click **🛏️ Rooms** in sidebar
2. Click **+ Add Room** button
3. Enter:
   - Room Number: 101
   - Room Type: Standard Room
   - Floor Number: 1
4. Click **Add Room**
5. More rooms will appear in the table

### 4. Make a Booking
1. Click **📅 Bookings** in sidebar
2. Click **+ New Booking** button
3. Select:
   - Guest: John Doe
   - Room: 101
   - Check-in: (select a future date)
   - Check-out: (select a later date)
   - Number of Guests: 1
4. Click **Create Booking**
5. System calculates total price automatically

### 5. Record a Payment
1. Click **💳 Payments** in sidebar
2. Click **+ Record Payment** button
3. Enter:
   - Booking ID: 1 (or the booking you just created)
   - Amount: 50 (or the total from booking)
   - Payment Method: Cash
4. Click **Record Payment**

### 6. View Reports
1. Click **📈 Reports** in sidebar
2. See occupancy and revenue statistics
3. All data updates in real-time

## 🛏️ Sample Data to Add

### Rooms
| Room # | Type | Floor |
|--------|------|-------|
| 101 | Standard Room | 1 |
| 102 | Standard Room | 1 |
| 201 | Double Room | 2 |
| 202 | Double Room | 2 |
| 301 | Suite | 3 |

### Test Bookings
1. Guest: John Doe
   - Room: 101
   - Check-in: 2026-02-15
   - Check-out: 2026-02-18
   - Total: $150 (3 nights × $50)

2. Guest: Jane Smith
   - Room: 201
   - Check-in: 2026-02-20
   - Check-out: 2026-02-23
   - Total: $240 (3 nights × $80)

## 💾 Database File Location
```
C:\Users\Immanuel Ronald\OneDrive\Desktop\hotel-management-system\backend\hotel_management.db
```

## 🔄 Restart Server
If you need to restart:
1. Press `Ctrl+C` in terminal
2. Run `npm start` again

## ✅ Verification Checklist

- [ ] Server running on localhost:5000
- [ ] Dashboard loads with 0 stats initially
- [ ] Can add guests
- [ ] Can see rooms listed
- [ ] Can create bookings
- [ ] Can record payments
- [ ] Reports show data

## 🆘 If Something Goes Wrong

### Server won't start
```powershell
# Try installing dependencies again
npm install

# Then start
npm start
```

### Port 5000 already in use
```powershell
# Kill the process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Database error
```powershell
# Delete the old database and restart
Remove-Item hotel_management.db
npm start
```

## 📱 Features You Can Test

✅ **Guest Management** - Add, edit, delete guests
✅ **Room Management** - Manage rooms and status
✅ **Booking System** - Create and track bookings
✅ **Price Calculation** - Auto-calculates based on dates
✅ **Payment Tracking** - Record and track payments
✅ **Occupancy Reports** - Real-time occupancy rates
✅ **Revenue Reports** - Track income and averages

## 🎓 Understanding the UI

### Sidebar (Left)
- Navigation menu for all sections
- Active section highlighted

### Header (Top)
- Current page title
- Current date and time

### Main Content (Center)
- Displays section content
- Forms toggle with buttons
- Data tables show records
- Status badges indicate room/booking status

### Color Scheme
- 🟣 **Purple** - Primary actions, availability
- 🟢 **Green** - Success, available items
- 🔴 **Red** - Danger, occupied
- 🟡 **Yellow** - Maintenance, warning
- 🔵 **Blue** - Info, confirmed

## 🚀 Next Steps

1. **Add more data** - Create at least 5 rooms and 10 guests
2. **Create bookings** - Make several bookings with different dates
3. **Test availability** - Note how the system prevents double-booking
4. **Check reports** - Watch occupancy rate and revenue change
5. **Try cancellations** - Cancel a booking and see status change

---

**Congratulations! Your Hotel Management System is ready to use! 🎉**
