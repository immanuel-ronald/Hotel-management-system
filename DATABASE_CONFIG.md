# Database Configuration Guide

This guide explains how to configure and switch between SQLite and Oracle databases.

## Current Setup: SQLite (Recommended for Development)

**Status**: ✅ Currently Active

**File**: `server_sqlite.js`

**Database Location**: `backend/hotel_management.db`

### Advantages
- ✅ No external setup required
- ✅ Perfect for development and testing
- ✅ Single file database (portable)
- ✅ Fast and lightweight
- ✅ Automatic table creation
- ✅ Works offline
- ✅ Cross-platform compatible

### Start SQLite Server
```bash
cd backend
npm start
```

Or explicitly:
```bash
npm run dev  # with auto-reload
```

## Alternative: Oracle Database (Production)

**File**: `server.js`

**Setup Required**: Yes - Oracle Database must be installed and running

### Prerequisites
1. **Oracle Database** installed and running
2. **Oracle Client** installed on your machine
3. **XEPDB1** database container created
4. Valid credentials

### Configuration Steps

#### 1. Edit `.env` file
```
DB_USER=system
DB_PASSWORD=your_oracle_password
DB_HOST=localhost
DB_PORT=1521
DB_SID=XEPDB1
NODE_ENV=development
PORT=5000
```

#### 2. Update `package.json`
Change the start script temporarily:
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "sqlite": "node server_sqlite.js"
}
```

#### 3. Install Oracle Dependencies
```bash
npm install
```

#### 4. Start Oracle Server
```bash
npm start
```

### Verifying Oracle Connection

You should see:
```
🏨 Hotel Management System Server running on http://localhost:5000
✅ room_types table created
✅ rooms table created
✅ guests table created
✅ bookings table created
✅ payments table created
...
```

## Switching Between Databases

### From Oracle to SQLite
```bash
# Edit package.json
"start": "node server_sqlite.js"

# Restart
npm start
```

### From SQLite to Oracle
```bash
# Edit package.json
"start": "node server.js"

# Ensure Oracle is running
# Update .env with your credentials

# Restart
npm start
```

## Database Compatibility

Both servers implement the **same API** - you can switch without changing the frontend!

### Endpoints Available
Both SQLite and Oracle support:
- ✅ All Guest endpoints
- ✅ All Room endpoints
- ✅ All Booking endpoints
- ✅ All Payment endpoints
- ✅ All Report endpoints

## Data Migration

### From SQLite to Oracle

If you want to migrate data from SQLite to Oracle:

1. **Export SQLite data** (using a tool or script)
2. **Create Oracle tables** (run server.js once)
3. **Import data** (manual SQL or custom script)

### From Oracle to SQLite

Similar approach - export Oracle data and import to SQLite.

## Database Structure

### Tables Created

Both systems create identical tables:

1. **room_types**
   - room_type_id (ID)
   - type_name (name)
   - description (details)
   - price_per_night (price)

2. **rooms**
   - room_id (ID)
   - room_number (number)
   - room_type_id (reference)
   - status (available/occupied/maintenance)
   - floor_number (floor)
   - created_date (timestamp)

3. **guests**
   - guest_id (ID)
   - first_name (name)
   - last_name (name)
   - email (unique)
   - phone (number)
   - address (location)
   - city (city)
   - country (country)
   - identification_type (type)
   - identification_number (number)
   - created_date (timestamp)

4. **bookings**
   - booking_id (ID)
   - guest_id (reference)
   - room_id (reference)
   - check_in_date (date)
   - check_out_date (date)
   - number_of_guests (count)
   - total_price (price)
   - booking_status (pending/confirmed/cancelled)
   - created_date (timestamp)

5. **payments**
   - payment_id (ID)
   - booking_id (reference)
   - payment_amount (amount)
   - payment_date (timestamp)
   - payment_method (method)
   - payment_status (status)
   - transaction_id (ID)

## Performance Comparison

| Feature | SQLite | Oracle |
|---------|--------|--------|
| Setup Time | < 1 minute | 15+ minutes |
| Single User | Excellent | Excellent |
| Multiple Users | Good | Excellent |
| Data Size | < 100MB | Unlimited |
| Network | Local only | Local/Remote |
| Concurrent Users | < 10 | 100+ |
| Transactions | Yes | Yes |
| Backups | File copy | Complex |

## Recommended Usage

### Development
```
Use SQLite (server_sqlite.js)
- Faster setup
- No dependencies
- Easy testing
```

### Testing
```
Use SQLite (server_sqlite.js)
- Reproducible results
- Easy cleanup
```

### Production
```
Use Oracle (server.js)
- Better scalability
- Enterprise support
- Remote access
- Better security options
```

## Troubleshooting

### SQLite Issues

**Database locked**
```
Solution: Restart the server
```

**Cannot write to file**
```
Solution: Check folder permissions
```

**Database corrupted**
```
Solution: Delete hotel_management.db and restart
```

### Oracle Issues

**Cannot connect to Oracle**
```
Solution: 
1. Check if Oracle is running
2. Verify .env credentials
3. Check network connectivity
```

**ORA-12170: TNS:Connect timeout**
```
Solution:
1. Ensure XEPDB1 is registered
2. Check listener status
3. Verify port 1521 is open
```

**ORA-01017: invalid username/password**
```
Solution:
1. Verify .env credentials
2. Reset Oracle password if needed
3. Check default user 'system'
```

## Backup & Recovery

### SQLite Backup
```bash
# Copy database file
copy backend\hotel_management.db backend\hotel_management.backup.db
```

### SQLite Recovery
```bash
# Restore from backup
copy backend\hotel_management.backup.db backend\hotel_management.db
npm start
```

### Oracle Backup
```bash
# Use Oracle tools (RMAN or Data Pump)
expdp system/password DIRECTORY=dpump_dir DUMPFILE=hotel_backup.dmp
```

## Monitoring

### SQLite
- Check file size: `hotel_management.db`
- Monitor disk space
- Keep backups

### Oracle
- Use Oracle Enterprise Manager
- Monitor tablespace usage
- Check alert logs
- Monitor performance metrics

## Best Practices

1. **Always backup before switching databases**
2. **Test thoroughly with both systems**
3. **Use SQLite for development**
4. **Use Oracle for production**
5. **Keep credentials secure in .env**
6. **Monitor database performance**
7. **Regular backups (weekly minimum)**
8. **Document any custom changes**

## Additional Notes

- The frontend doesn't know which database is being used
- All API responses are identical
- Error messages may vary slightly
- Performance characteristics differ
- Both are fully production-ready for their respective scales

---

**For questions about database setup, refer to the main README.md**
