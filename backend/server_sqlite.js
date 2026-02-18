require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// ✅ SQLite DB Config
const dbPath = path.join(__dirname, "hotel_management.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("❌ Error opening database:", err.message);
  else console.log("✅ Connected to SQLite Database");
});

// ✅ Initialize Database Schema
function initializeDatabase() {
  db.serialize(() => {
    // Create ROOM_TYPES table
    db.run(
      `CREATE TABLE IF NOT EXISTS room_types (
        room_type_id INTEGER PRIMARY KEY AUTOINCREMENT,
        type_name TEXT NOT NULL,
        description TEXT,
        price_per_night REAL NOT NULL
      )`,
      (err) => {
        if (err) console.error("Error creating room_types table:", err.message);
        else console.log("✅ room_types table ready");
      }
    );

    // Create ROOMS table
    db.run(
      `CREATE TABLE IF NOT EXISTS rooms (
        room_id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_number TEXT UNIQUE NOT NULL,
        room_type_id INTEGER NOT NULL,
        status TEXT DEFAULT 'available',
        floor_number INTEGER,
        created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (room_type_id) REFERENCES room_types(room_type_id)
      )`,
      (err) => {
        if (err) console.error("Error creating rooms table:", err.message);
        else console.log("✅ rooms table ready");
      }
    );

    // Create GUESTS table
    db.run(
      `CREATE TABLE IF NOT EXISTS guests (
        guest_id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        address TEXT,
        city TEXT,
        country TEXT,
        identification_type TEXT,
        identification_number TEXT,
        created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      (err) => {
        if (err) console.error("Error creating guests table:", err.message);
        else console.log("✅ guests table ready");
      }
    );

    // Create BOOKINGS table
    db.run(
      `CREATE TABLE IF NOT EXISTS bookings (
        booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
        guest_id INTEGER NOT NULL,
        room_id INTEGER NOT NULL,
        check_in_date DATE NOT NULL,
        check_out_date DATE NOT NULL,
        number_of_guests INTEGER,
        total_price REAL,
        booking_status TEXT DEFAULT 'pending',
        created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (guest_id) REFERENCES guests(guest_id),
        FOREIGN KEY (room_id) REFERENCES rooms(room_id)
      )`,
      (err) => {
        if (err) console.error("Error creating bookings table:", err.message);
        else console.log("✅ bookings table ready");
      }
    );

    // Create PAYMENTS table
    db.run(
      `CREATE TABLE IF NOT EXISTS payments (
        payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id INTEGER NOT NULL,
        payment_amount REAL,
        payment_date TIMESTAMP,
        payment_method TEXT,
        payment_status TEXT,
        transaction_id TEXT,
        FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
      )`,
      (err) => {
        if (err) console.error("Error creating payments table:", err.message);
        else console.log("✅ payments table ready");
      }
    );

    // Insert sample room types if not exists
    db.get("SELECT COUNT(*) as cnt FROM room_types", (err, row) => {
      if (row && row.cnt === 0) {
        const roomTypes = [
          ["Standard Room", "Single bed, shared bathroom", 50],
          ["Double Room", "Double bed, private bathroom", 80],
          ["Suite", "Multiple rooms, luxury amenities", 150]
        ];

        roomTypes.forEach(rt => {
          db.run(
            "INSERT INTO room_types (type_name, description, price_per_night) VALUES (?, ?, ?)",
            rt
          );
        });
        console.log("✅ Sample room types inserted");
      }
    });
  });
}

// ✅ Helper function to run queries
function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function allQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

// ✅ GUESTS ENDPOINTS

// Add Guest
app.post("/api/guests", async (req, res) => {
  try {
    const { firstName, lastName, email, phone, address, city, country, identificationType, identificationNumber } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: "First name, last name, and email are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    if (phone) {
      const phoneRegex = /^[0-9]{7,15}$/;
      if (!phoneRegex.test(phone.replace(/[-\s]/g, ""))) {
        return res.status(400).json({ message: "Invalid phone number format" });
      }
    }

    await runQuery(
      `INSERT INTO guests (first_name, last_name, email, phone, address, city, country, identification_type, identification_number)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone || null, address || null, city || null, country || null, identificationType || null, identificationNumber || null]
    );

    res.json({ message: "Guest added successfully" });
  } catch (err) {
    console.error(err);
    if (err.message.includes("UNIQUE constraint")) {
      res.status(400).json({ message: "Email already exists" });
    } else {
      res.status(500).json({ message: "Database error: " + err.message });
    }
  }
});

// Get All Guests (ascending order)
app.get("/api/guests", async (req, res) => {
  try {
    const guests = await allQuery(
      "SELECT guest_id, first_name, last_name, email, phone, city, country FROM guests ORDER BY guest_id ASC"
    );
    res.json(guests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Get Guest by ID
app.get("/api/guests/:id", async (req, res) => {
  try {
    const guest = await getQuery(
      "SELECT * FROM guests WHERE guest_id = ?",
      [req.params.id]
    );

    if (!guest) {
      return res.status(404).json({ message: "Guest not found" });
    }

    res.json(guest);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Update Guest
app.put("/api/guests/:id", async (req, res) => {
  try {
    const { firstName, lastName, email, phone, address, city, country } = req.body;
    const result = await runQuery(
      `UPDATE guests 
       SET first_name = ?, last_name = ?, email = ?, phone = ?, address = ?, city = ?, country = ?
       WHERE guest_id = ?`,
      [firstName, lastName, email, phone, address, city, country, req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: "Guest not found" });
    }

    res.json({ message: "Guest updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Delete Guest
app.delete("/api/guests/:id", async (req, res) => {
  try {
    const result = await runQuery(
      "DELETE FROM guests WHERE guest_id = ?",
      [req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: "Guest not found" });
    }

    res.json({ message: "Guest deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ ROOM TYPES ENDPOINTS

// Get All Room Types
app.get("/api/room-types", async (req, res) => {
  try {
    const roomTypes = await allQuery(
      "SELECT room_type_id, type_name, description, price_per_night FROM room_types"
    );
    res.json(roomTypes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ ROOMS ENDPOINTS

// Add Room
app.post("/api/rooms", async (req, res) => {
  try {
    const { roomNumber, roomTypeId, floorNumber } = req.body;

    if (!roomNumber || !roomTypeId) {
      return res.status(400).json({ message: "Room number and room type are required" });
    }

    await runQuery(
      `INSERT INTO rooms (room_number, room_type_id, floor_number, status)
       VALUES (?, ?, ?, 'available')`,
      [roomNumber, roomTypeId, floorNumber || null]
    );

    res.json({ message: "Room added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error: " + err.message });
  }
});

// Get All Rooms
app.get("/api/rooms", async (req, res) => {
  try {
    const rooms = await allQuery(
      `SELECT r.room_id, r.room_number, r.room_type_id, r.status, r.floor_number, rt.type_name, rt.price_per_night
       FROM rooms r
       JOIN room_types rt ON r.room_type_id = rt.room_type_id
       ORDER BY r.room_number`
    );
    res.json(rooms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Get Available Rooms
app.get("/api/rooms/available/:checkInDate/:checkOutDate", async (req, res) => {
  try {
    const { checkInDate, checkOutDate } = req.params;
    const rooms = await allQuery(
      `SELECT r.room_id, r.room_number, r.room_type_id, rt.type_name, rt.price_per_night
       FROM rooms r
       JOIN room_types rt ON r.room_type_id = rt.room_type_id
       WHERE r.room_id NOT IN (
         SELECT room_id FROM bookings 
         WHERE booking_status != 'cancelled'
         AND NOT (date(check_out_date) <= date(?) OR date(check_in_date) >= date(?))
       )
       AND r.status = 'available'`,
      [checkInDate, checkOutDate]
    );
    res.json(rooms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Update Room Status
app.put("/api/rooms/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["available", "occupied", "maintenance"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await runQuery(
      "UPDATE rooms SET status = ? WHERE room_id = ?",
      [status, req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ message: "Room status updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ BOOKINGS ENDPOINTS

// Add Booking
app.post("/api/bookings", async (req, res) => {
  try {
    const { guestId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    if (!guestId || !roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Get room price
    const roomType = await getQuery(
      `SELECT rt.price_per_night FROM rooms r
       JOIN room_types rt ON r.room_type_id = rt.room_type_id
       WHERE r.room_id = ?`,
      [roomId]
    );

    if (!roomType) {
      return res.status(404).json({ message: "Room not found" });
    }

    const pricePerNight = roomType.price_per_night;
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = pricePerNight * nights;

    await runQuery(
      `INSERT INTO bookings (guest_id, room_id, check_in_date, check_out_date, number_of_guests, total_price, booking_status)
       VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
      [guestId, roomId, checkInDate, checkOutDate, numberOfGuests, totalPrice]
    );

    // Mark room as occupied
    await runQuery(
      `UPDATE rooms SET status = 'occupied' WHERE room_id = ?`,
      [roomId]
    );

    res.json({ message: "Booking created successfully", totalPrice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error: " + err.message });
  }
});

// Get All Bookings
app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await allQuery(
      `SELECT b.booking_id, b.guest_id, g.first_name, g.last_name, b.room_id, r.room_number, 
              b.check_in_date, b.check_out_date, b.number_of_guests, b.total_price, b.booking_status
       FROM bookings b
       JOIN guests g ON b.guest_id = g.guest_id
       JOIN rooms r ON b.room_id = r.room_id
       ORDER BY b.check_in_date DESC`
    );

    const formattedBookings = bookings.map(b => ({
      booking_id: b.booking_id,
      guest_id: b.guest_id,
      guest_name: b.first_name + " " + b.last_name,
      room_id: b.room_id,
      room_number: b.room_number,
      check_in_date: b.check_in_date,
      check_out_date: b.check_out_date,
      number_of_guests: b.number_of_guests,
      total_price: b.total_price,
      booking_status: b.booking_status
    }));

    res.json(formattedBookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Get Booking by ID
app.get("/api/bookings/:id", async (req, res) => {
  try {
    const booking = await getQuery(
      "SELECT * FROM bookings WHERE booking_id = ?",
      [req.params.id]
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Cancel Booking
app.put("/api/bookings/:id/cancel", async (req, res) => {
  try {
    // Get booking to find associated room
    const booking = await getQuery(
      `SELECT room_id FROM bookings WHERE booking_id = ?`,
      [req.params.id]
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const result = await runQuery(
      `UPDATE bookings SET booking_status = 'cancelled' WHERE booking_id = ?`,
      [req.params.id]
    );

    // If updated, set room back to available
    if (result.changes > 0) {
      await runQuery(
        `UPDATE rooms SET status = 'available' WHERE room_id = ?`,
        [booking.room_id]
      );
      res.json({ message: "Booking cancelled successfully" });
    } else {
      res.status(500).json({ message: "Failed to cancel booking" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ PAYMENTS ENDPOINTS

// Add Payment
app.post("/api/payments", async (req, res) => {
  try {
    const { bookingId, paymentAmount, paymentMethod } = req.body;

    if (!bookingId || !paymentAmount || !paymentMethod) {
      return res.status(400).json({ message: "All fields are required" });
    }

    await runQuery(
      `INSERT INTO payments (booking_id, payment_amount, payment_date, payment_method, payment_status, transaction_id)
       VALUES (?, ?, datetime('now'), ?, 'completed', lower(hex(randomblob(16))))`,
      [bookingId, paymentAmount, paymentMethod]
    );

    res.json({ message: "Payment recorded successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Get All Payments
app.get("/api/payments", async (req, res) => {
  try {
    const payments = await allQuery(
      "SELECT payment_id, booking_id, payment_amount, payment_date, payment_method, payment_status FROM payments ORDER BY payment_date DESC"
    );
    res.json(payments || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Get Payment by Booking ID
app.get("/api/payments/booking/:bookingId", async (req, res) => {
  try {
    const payments = await allQuery(
      "SELECT payment_id, booking_id, payment_amount, payment_date, payment_method, payment_status FROM payments WHERE booking_id = ?",
      [req.params.bookingId]
    );
    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ REPORTS ENDPOINTS

// Get Occupancy Report
app.get("/api/reports/occupancy", async (req, res) => {
  try {
    const result = await getQuery(
      `SELECT COUNT(DISTINCT r.room_id) as total_rooms, 
              COUNT(DISTINCT CASE WHEN b.booking_id IS NOT NULL AND date('now') BETWEEN date(b.check_in_date) AND date(b.check_out_date) THEN r.room_id END) as occupied_rooms
       FROM rooms r
       LEFT JOIN bookings b ON r.room_id = b.room_id AND b.booking_status = 'confirmed'`
    );

    const occupancy = {
      total_rooms: result.total_rooms || 0,
      occupied_rooms: result.occupied_rooms || 0,
      available_rooms: (result.total_rooms || 0) - (result.occupied_rooms || 0),
      occupancy_rate: result.total_rooms ? ((result.occupied_rooms / result.total_rooms) * 100).toFixed(2) : 0
    };

    res.json(occupancy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// Get Revenue Report
app.get("/api/reports/revenue", async (req, res) => {
  try {
    const result = await getQuery(
      `SELECT SUM(total_price) as total_revenue, COUNT(*) as total_bookings
       FROM bookings
       WHERE booking_status = 'confirmed'`
    );

    const revenue = {
      total_revenue: result.total_revenue || 0,
      total_bookings: result.total_bookings || 0,
      average_booking_value: (result.total_revenue && result.total_bookings) ? (result.total_revenue / result.total_bookings).toFixed(2) : 0
    };

    res.json(revenue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ Initialize Database and Start Server
initializeDatabase();

// Robust server start: try PORT, on EADDRINUSE try next ports up to a limit
const MAX_PORT_RETRIES = 10;
let serverInstance = null;

function startServer(port, retriesLeft = MAX_PORT_RETRIES) {
  serverInstance = app.listen(port, () => {
    console.log(`🏨 Hotel Management System Server running on http://localhost:${port}`);
    console.log(`📄 Database: ${dbPath}`);
  });

  serverInstance.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && retriesLeft > 0) {
      console.warn(`Port ${port} in use, trying port ${port + 1}...`);
      setTimeout(() => startServer(port + 1, retriesLeft - 1), 500);
    } else {
      console.error('Failed to start server:', err);
      process.exit(1);
    }
  });
}

startServer(Number(PORT));

// Graceful shutdown
function shutdown() {
  console.log('\n🛑 Shutting down server...');
  try { if (serverInstance) serverInstance.close(); } catch (e) {}
  try { db.close(); } catch (e) {}
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
