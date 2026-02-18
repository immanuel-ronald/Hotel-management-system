require("dotenv").config();
const express = require("express");
const cors = require("cors");
const oracledb = require("oracledb");

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("../frontend"));

// ✅ Oracle DB Config
const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SID}`
};

// ✅ Initialize Database Schema
async function initializeDatabase() {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);

    // Create ROOM_TYPES table
    try {
      await connection.execute(
        `CREATE TABLE room_types (
          room_type_id NUMBER PRIMARY KEY,
          type_name VARCHAR2(50),
          description VARCHAR2(200),
          price_per_night NUMBER(10, 2)
        )`
      );
      console.log("✅ room_types table created");
    } catch (e) {
      if (e.errorNum !== 955) throw e;
    }

    // Create ROOMS table
    try {
      await connection.execute(
        `CREATE TABLE rooms (
          room_id NUMBER PRIMARY KEY,
          room_number VARCHAR2(10) UNIQUE,
          room_type_id NUMBER REFERENCES room_types(room_type_id),
          status VARCHAR2(20) DEFAULT 'available',
          floor_number NUMBER,
          created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      );
      console.log("✅ rooms table created");
    } catch (e) {
      if (e.errorNum !== 955) throw e;
    }

    // Create GUESTS table
    try {
      await connection.execute(
        `CREATE TABLE guests (
          guest_id NUMBER PRIMARY KEY,
          first_name VARCHAR2(50) NOT NULL,
          last_name VARCHAR2(50) NOT NULL,
          email VARCHAR2(100) UNIQUE,
          phone VARCHAR2(15),
          address VARCHAR2(200),
          city VARCHAR2(50),
          country VARCHAR2(50),
          identification_type VARCHAR2(50),
          identification_number VARCHAR2(50),
          created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      );
      console.log("✅ guests table created");
    } catch (e) {
      if (e.errorNum !== 955) throw e;
    }

    // Create BOOKINGS table
    try {
      await connection.execute(
        `CREATE TABLE bookings (
          booking_id NUMBER PRIMARY KEY,
          guest_id NUMBER REFERENCES guests(guest_id),
          room_id NUMBER REFERENCES rooms(room_id),
          check_in_date DATE NOT NULL,
          check_out_date DATE NOT NULL,
          number_of_guests NUMBER,
          total_price NUMBER(10, 2),
          booking_status VARCHAR2(20) DEFAULT 'pending',
          created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      );
      console.log("✅ bookings table created");
    } catch (e) {
      if (e.errorNum !== 955) throw e;
    }

    // Create PAYMENTS table
    try {
      await connection.execute(
        `CREATE TABLE payments (
          payment_id NUMBER PRIMARY KEY,
          booking_id NUMBER REFERENCES bookings(booking_id),
          payment_amount NUMBER(10, 2),
          payment_date TIMESTAMP,
          payment_method VARCHAR2(50),
          payment_status VARCHAR2(20),
          transaction_id VARCHAR2(100)
        )`
      );
      console.log("✅ payments table created");
    } catch (e) {
      if (e.errorNum !== 955) throw e;
    }

    // Create sequences for ID generation
    try {
      await connection.execute("CREATE SEQUENCE room_type_seq START WITH 1 INCREMENT BY 1");
      console.log("✅ room_type_seq created");
    } catch (e) {
      if (e.errorNum !== 2289) throw e;
    }

    try {
      await connection.execute("CREATE SEQUENCE room_seq START WITH 1 INCREMENT BY 1");
      console.log("✅ room_seq created");
    } catch (e) {
      if (e.errorNum !== 2289) throw e;
    }

    try {
      await connection.execute("CREATE SEQUENCE guest_seq START WITH 1 INCREMENT BY 1");
      console.log("✅ guest_seq created");
    } catch (e) {
      if (e.errorNum !== 2289) throw e;
    }

    try {
      await connection.execute("CREATE SEQUENCE booking_seq START WITH 1 INCREMENT BY 1");
      console.log("✅ booking_seq created");
    } catch (e) {
      if (e.errorNum !== 2289) throw e;
    }

    try {
      await connection.execute("CREATE SEQUENCE payment_seq START WITH 1 INCREMENT BY 1");
      console.log("✅ payment_seq created");
    } catch (e) {
      if (e.errorNum !== 2289) throw e;
    }

    // Insert sample room types if not exists
    try {
      const result = await connection.execute(
        "SELECT COUNT(*) as cnt FROM room_types"
      );
      if (result.rows[0][0] === 0) {
        await connection.execute(
          `INSERT INTO room_types (room_type_id, type_name, description, price_per_night)
           VALUES (room_type_seq.NEXTVAL, :1, :2, :3)`,
          ["Standard Room", "Single bed, shared bathroom", 50],
          { autoCommit: true }
        );
        await connection.execute(
          `INSERT INTO room_types (room_type_id, type_name, description, price_per_night)
           VALUES (room_type_seq.NEXTVAL, :1, :2, :3)`,
          ["Double Room", "Double bed, private bathroom", 80],
          { autoCommit: true }
        );
        await connection.execute(
          `INSERT INTO room_types (room_type_id, type_name, description, price_per_night)
           VALUES (room_type_seq.NEXTVAL, :1, :2, :3)`,
          ["Suite", "Multiple rooms, luxury amenities", 150],
          { autoCommit: true }
        );
        console.log("✅ Sample room types inserted");
      }
    } catch (e) {
      console.log("Room types already exist or error inserting");
    }

    console.log("✅ Database initialized successfully");
  } catch (err) {
    console.error("❌ Error initializing database:", err.message);
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
}

// ✅ GUESTS ENDPOINTS

// Add Guest
app.post("/api/guests", async (req, res) => {
  let connection;
  try {
    const { firstName, lastName, email, phone, address, city, country, identificationType, identificationNumber } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: "First name, last name, and email are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const phoneRegex = /^[0-9]{7,15}$/;
    if (phone && !phoneRegex.test(phone.replace(/[-\s]/g, ""))) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }

    connection = await oracledb.getConnection(dbConfig);

    await connection.execute(
      `INSERT INTO guests (guest_id, first_name, last_name, email, phone, address, city, country, identification_type, identification_number)
       VALUES (guest_seq.NEXTVAL, :firstName, :lastName, :email, :phone, :address, :city, :country, :identificationType, :identificationNumber)`,
      { firstName, lastName, email, phone: phone || null, address: address || null, city: city || null, country: country || null, identificationType: identificationType || null, identificationNumber: identificationNumber || null },
      { autoCommit: true }
    );

    res.json({ message: "Guest added successfully" });
  } catch (err) {
    console.error(err);
    if (err.message.includes("UNIQUE constraint")) {
      res.status(400).json({ message: "Email already exists" });
    } else {
      res.status(500).json({ message: "Database error: " + err.message });
    }
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get All Guests
app.get("/api/guests", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      "SELECT guest_id, first_name, last_name, email, phone, city, country FROM guests"
    );

    const guests = result.rows.map(row => ({
      guest_id: row[0],
      first_name: row[1],
      last_name: row[2],
      email: row[3],
      phone: row[4],
      city: row[5],
      country: row[6]
    }));

    res.json(guests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get Guest by ID
app.get("/api/guests/:id", async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      "SELECT * FROM guests WHERE guest_id = :id",
      { id }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Guest not found" });
    }

    const row = result.rows[0];
    const guest = {
      guest_id: row[0],
      first_name: row[1],
      last_name: row[2],
      email: row[3],
      phone: row[4],
      address: row[5],
      city: row[6],
      country: row[7],
      identification_type: row[8],
      identification_number: row[9]
    };

    res.json(guest);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Update Guest
app.put("/api/guests/:id", async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { firstName, lastName, email, phone, address, city, country } = req.body;

    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `UPDATE guests 
       SET first_name = :firstName, last_name = :lastName, email = :email, phone = :phone, address = :address, city = :city, country = :country
       WHERE guest_id = :id`,
      { firstName, lastName, email, phone, address, city, country, id },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: "Guest not found" });
    }

    res.json({ message: "Guest updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Delete Guest
app.delete("/api/guests/:id", async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      "DELETE FROM guests WHERE guest_id = :id",
      { id },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: "Guest not found" });
    }

    res.json({ message: "Guest deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ✅ ROOM TYPES ENDPOINTS

// Get All Room Types
app.get("/api/room-types", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      "SELECT room_type_id, type_name, description, price_per_night FROM room_types"
    );

    const roomTypes = result.rows.map(row => ({
      room_type_id: row[0],
      type_name: row[1],
      description: row[2],
      price_per_night: row[3]
    }));

    res.json(roomTypes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ✅ ROOMS ENDPOINTS

// Add Room
app.post("/api/rooms", async (req, res) => {
  let connection;
  try {
    const { roomNumber, roomTypeId, floorNumber } = req.body;

    if (!roomNumber || !roomTypeId) {
      return res.status(400).json({ message: "Room number and room type are required" });
    }

    connection = await oracledb.getConnection(dbConfig);

    await connection.execute(
      `INSERT INTO rooms (room_id, room_number, room_type_id, floor_number, status)
       VALUES (room_seq.NEXTVAL, :roomNumber, :roomTypeId, :floorNumber, 'available')`,
      { roomNumber, roomTypeId, floorNumber: floorNumber || null },
      { autoCommit: true }
    );

    res.json({ message: "Room added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error: " + err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get All Rooms
app.get("/api/rooms", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `SELECT r.room_id, r.room_number, r.room_type_id, r.status, r.floor_number, rt.type_name, rt.price_per_night
       FROM rooms r
       JOIN room_types rt ON r.room_type_id = rt.room_type_id`
    );

    const rooms = result.rows.map(row => ({
      room_id: row[0],
      room_number: row[1],
      room_type_id: row[2],
      status: row[3],
      floor_number: row[4],
      type_name: row[5],
      price_per_night: row[6]
    }));

    res.json(rooms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get Available Rooms
app.get("/api/rooms/available/:checkInDate/:checkOutDate", async (req, res) => {
  let connection;
  try {
    const { checkInDate, checkOutDate } = req.params;
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `SELECT r.room_id, r.room_number, r.room_type_id, rt.type_name, rt.price_per_night
       FROM rooms r
       JOIN room_types rt ON r.room_type_id = rt.room_type_id
       WHERE r.room_id NOT IN (
         SELECT room_id FROM bookings 
         WHERE booking_status != 'cancelled'
         AND NOT (check_out_date <= TO_DATE(:checkInDate, 'YYYY-MM-DD') OR check_in_date >= TO_DATE(:checkOutDate, 'YYYY-MM-DD'))
       )
       AND r.status = 'available'`,
      { checkInDate, checkOutDate }
    );

    const rooms = result.rows.map(row => ({
      room_id: row[0],
      room_number: row[1],
      room_type_id: row[2],
      type_name: row[3],
      price_per_night: row[4]
    }));

    res.json(rooms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Update Room Status
app.put("/api/rooms/:id/status", async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["available", "occupied", "maintenance"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      "UPDATE rooms SET status = :status WHERE room_id = :id",
      { status, id },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ message: "Room status updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ✅ BOOKINGS ENDPOINTS

// Add Booking
app.post("/api/bookings", async (req, res) => {
  let connection;
  try {
    const { guestId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    if (!guestId || !roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ message: "All fields are required" });
    }

    connection = await oracledb.getConnection(dbConfig);

    // Get room price
    const priceResult = await connection.execute(
      `SELECT rt.price_per_night FROM rooms r
       JOIN room_types rt ON r.room_type_id = rt.room_type_id
       WHERE r.room_id = :roomId`,
      { roomId }
    );

    if (priceResult.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    const pricePerNight = priceResult.rows[0][0];
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = pricePerNight * nights;

    await connection.execute(
      `INSERT INTO bookings (booking_id, guest_id, room_id, check_in_date, check_out_date, number_of_guests, total_price, booking_status)
       VALUES (booking_seq.NEXTVAL, :guestId, :roomId, TO_DATE(:checkInDate, 'YYYY-MM-DD'), TO_DATE(:checkOutDate, 'YYYY-MM-DD'), :numberOfGuests, :totalPrice, 'confirmed')`,
      { guestId, roomId, checkInDate, checkOutDate, numberOfGuests, totalPrice },
      { autoCommit: true }
    );

    res.json({ message: "Booking created successfully", totalPrice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error: " + err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get All Bookings
app.get("/api/bookings", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `SELECT b.booking_id, b.guest_id, g.first_name, g.last_name, b.room_id, r.room_number, 
              b.check_in_date, b.check_out_date, b.number_of_guests, b.total_price, b.booking_status
       FROM bookings b
       JOIN guests g ON b.guest_id = g.guest_id
       JOIN rooms r ON b.room_id = r.room_id
       ORDER BY b.check_in_date DESC`
    );

    const bookings = result.rows.map(row => ({
      booking_id: row[0],
      guest_id: row[1],
      guest_name: row[2] + " " + row[3],
      room_id: row[4],
      room_number: row[5],
      check_in_date: row[6],
      check_out_date: row[7],
      number_of_guests: row[8],
      total_price: row[9],
      booking_status: row[10]
    }));

    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get Booking by ID
app.get("/api/bookings/:id", async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `SELECT * FROM bookings WHERE booking_id = :id`,
      { id }
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const row = result.rows[0];
    const booking = {
      booking_id: row[0],
      guest_id: row[1],
      room_id: row[2],
      check_in_date: row[3],
      check_out_date: row[4],
      number_of_guests: row[5],
      total_price: row[6],
      booking_status: row[7]
    };

    res.json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Cancel Booking
app.put("/api/bookings/:id/cancel", async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `UPDATE bookings SET booking_status = 'cancelled' WHERE booking_id = :id`,
      { id },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ✅ PAYMENTS ENDPOINTS

// Add Payment
app.post("/api/payments", async (req, res) => {
  let connection;
  try {
    const { bookingId, paymentAmount, paymentMethod } = req.body;

    if (!bookingId || !paymentAmount || !paymentMethod) {
      return res.status(400).json({ message: "All fields are required" });
    }

    connection = await oracledb.getConnection(dbConfig);

    await connection.execute(
      `INSERT INTO payments (payment_id, booking_id, payment_amount, payment_date, payment_method, payment_status, transaction_id)
       VALUES (payment_seq.NEXTVAL, :bookingId, :paymentAmount, CURRENT_TIMESTAMP, :paymentMethod, 'completed', SYS_GUID())`,
      { bookingId, paymentAmount, paymentMethod },
      { autoCommit: true }
    );

    res.json({ message: "Payment recorded successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get Payment by Booking ID
app.get("/api/payments/booking/:bookingId", async (req, res) => {
  let connection;
  try {
    const { bookingId } = req.params;
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      "SELECT payment_id, booking_id, payment_amount, payment_date, payment_method, payment_status FROM payments WHERE booking_id = :bookingId",
      { bookingId }
    );

    const payments = result.rows.map(row => ({
      payment_id: row[0],
      booking_id: row[1],
      payment_amount: row[2],
      payment_date: row[3],
      payment_method: row[4],
      payment_status: row[5]
    }));

    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ✅ REPORTS ENDPOINTS

// Get Occupancy Report
app.get("/api/reports/occupancy", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `SELECT COUNT(DISTINCT r.room_id) as total_rooms, 
              COUNT(DISTINCT CASE WHEN b.booking_id IS NOT NULL AND TRUNC(SYSDATE) BETWEEN b.check_in_date AND b.check_out_date THEN r.room_id END) as occupied_rooms
       FROM rooms r
       LEFT JOIN bookings b ON r.room_id = b.room_id AND b.booking_status = 'confirmed'`
    );

    const row = result.rows[0];
    const occupancy = {
      total_rooms: row[0],
      occupied_rooms: row[1],
      available_rooms: row[0] - row[1],
      occupancy_rate: ((row[1] / row[0]) * 100).toFixed(2)
    };

    res.json(occupancy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Get Revenue Report
app.get("/api/reports/revenue", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `SELECT SUM(total_price) as total_revenue, COUNT(*) as total_bookings
       FROM bookings
       WHERE booking_status = 'confirmed'`
    );

    const row = result.rows[0];
    const revenue = {
      total_revenue: row[0] || 0,
      total_bookings: row[1] || 0,
      average_booking_value: row[0] && row[1] ? (row[0] / row[1]).toFixed(2) : 0
    };

    res.json(revenue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ✅ Start Server
initializeDatabase();

app.listen(PORT, () => {
  console.log(`🏨 Hotel Management System Server running on http://localhost:${PORT}`);
});