const mongoose = require('mongoose');
require('dotenv').config();

async function migrateFields() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        
        const db = mongoose.connection.db;
        
        // 1. StudentManagement: course → branch, lastUpdated → updatedAt
        console.log('📚 Migrating StudentManagement...');
        await db.collection('studentmanagements').updateMany(
            {},
            { $rename: { "course": "branch", "lastUpdated": "updatedAt" } }
        );
        
        // 2. AttendanceSession: studentName → name, lastUpdate → updatedAt
        console.log('📝 Migrating AttendanceSession...');
        await db.collection('attendancesessions').updateMany(
            {},
            { $rename: { "studentName": "name", "lastUpdate": "updatedAt" } }
        );
        
        // 3. AttendanceRecord: studentName → name
        console.log('📊 Migrating AttendanceRecord...');
        await db.collection('attendancerecords').updateMany(
            {},
            { $rename: { "studentName": "name" } }
        );
        
        // 4. Timetable: lastUpdated → updatedAt
        console.log('📅 Migrating Timetable...');
        await db.collection('timetables').updateMany(
            {},
            { $rename: { "lastUpdated": "updatedAt" } }
        );
        
        console.log('✅ Migration completed successfully!');
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrateFields();