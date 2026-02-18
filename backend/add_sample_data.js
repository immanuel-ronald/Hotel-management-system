// Add Sample Rooms to Database
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'hotel_management.db');
const db = new sqlite3.Database(dbPath);

// Room type mapping
const roomTypeMap = {
  'Standard': 1,
  'Double': 2,
  'Suite': 3
};

// Sample rooms data
const sampleRooms = [
  { room_number: '101', room_type: 'Standard', floor: 1, status: 'available' },
  { room_number: '102', room_type: 'Double', floor: 1, status: 'available' },
  { room_number: '103', room_type: 'Standard', floor: 1, status: 'available' },
  { room_number: '104', room_type: 'Suite', floor: 1, status: 'available' },
  { room_number: '105', room_type: 'Double', floor: 1, status: 'available' },
  
  { room_number: '201', room_type: 'Standard', floor: 2, status: 'available' },
  { room_number: '202', room_type: 'Double', floor: 2, status: 'available' },
  { room_number: '203', room_type: 'Standard', floor: 2, status: 'occupied' },
  { room_number: '204', room_type: 'Suite', floor: 2, status: 'available' },
  { room_number: '205', room_type: 'Double', floor: 2, status: 'available' },
  
  { room_number: '301', room_type: 'Standard', floor: 3, status: 'available' },
  { room_number: '302', room_type: 'Double', floor: 3, status: 'available' },
  { room_number: '303', room_type: 'Suite', floor: 3, status: 'available' },
  { room_number: '304', room_type: 'Standard', floor: 3, status: 'maintenance' },
  { room_number: '305', room_type: 'Double', floor: 3, status: 'available' },
];

console.log('📝 Adding 15 sample rooms to database...');

let count = 0;

sampleRooms.forEach((room) => {
  const room_type_id = roomTypeMap[room.room_type];
  
  db.run(
    `INSERT INTO rooms (room_number, room_type_id, floor_number, status) 
     VALUES (?, ?, ?, ?)`,
    [room.room_number, room_type_id, room.floor, room.status],
    function(err) {
      if (err) {
        console.error(`❌ Error adding room ${room.room_number}:`, err.message);
      } else {
        count++;
        console.log(`✅ Room ${room.room_number} added (${room.room_type}, Floor ${room.floor})`);
      }
      
      // When all are done
      if (count === sampleRooms.length) {
        console.log(`\n✨ Successfully added ${count} sample rooms!`);
        console.log('🚀 Your hotel now has:');
        console.log('   - 5 rooms on each floor (Floors 1-3)');
        console.log('   - Mix of Standard, Double, and Suite rooms');
        console.log('   - 1 occupied room (203)');
        console.log('   - 1 maintenance room (304)');
        console.log('   - 12 available rooms ready for booking\n');
        db.close();
      }
    }
  );
});

// Handle errors
db.on('error', (err) => {
  console.error('❌ Database error:', err);
});
