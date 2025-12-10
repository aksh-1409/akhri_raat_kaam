/**
 * Check Aditya Singh's Attendance Records
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function checkAdityaRecords() {
    try {
        console.log('🔍 Checking Aditya Singh attendance records...\n');
        
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        
        const db = mongoose.connection.db;
        
        // Get all records for Aditya Singh
        const records = await db.collection('attendancerecords').find({
            enrollmentNo: "0246CS241001"
        }).sort({ date: -1 }).limit(10).toArray();
        
        console.log(`📊 Found ${records.length} recent records for Aditya Singh:\n`);
        
        let totalSeconds = 0;
        let presentDays = 0;
        
        records.forEach((record, index) => {
            const date = new Date(record.date).toDateString();
            const hours = Math.floor((record.totalAttended || 0) / 3600);
            const minutes = Math.floor(((record.totalAttended || 0) % 3600) / 60);
            
            console.log(`${index + 1}. ${date}:`);
            console.log(`   Status: ${record.status}`);
            console.log(`   Total Attended: ${record.totalAttended || 0} seconds (${hours}h ${minutes}m)`);
            console.log(`   Day Percentage: ${record.dayPercentage || 0}%`);
            console.log(`   Timer Value: ${record.timerValue || 0}`);
            console.log('');
            
            if (record.status === 'present') {
                totalSeconds += (record.totalAttended || 0);
                presentDays++;
            }
        });
        
        // Calculate totals from these 10 records
        const totalHours = Math.floor(totalSeconds / 3600);
        const totalMinutes = Math.floor((totalSeconds % 3600) / 60);
        
        console.log('📊 SUMMARY (from these 10 records):');
        console.log(`   Present Days: ${presentDays}`);
        console.log(`   Total Time: ${totalHours}h ${totalMinutes}m`);
        console.log(`   Total Seconds: ${totalSeconds}`);
        
        // Get total count of all records
        const totalRecords = await db.collection('attendancerecords').countDocuments({
            enrollmentNo: "0246CS241001"
        });
        
        const totalPresentRecords = await db.collection('attendancerecords').countDocuments({
            enrollmentNo: "0246CS241001",
            status: "present"
        });
        
        console.log(`\n📈 FULL DATABASE STATS:`);
        console.log(`   Total Records: ${totalRecords}`);
        console.log(`   Present Records: ${totalPresentRecords}`);
        console.log(`   Absent Records: ${totalRecords - totalPresentRecords}`);
        
        await mongoose.disconnect();
        
    } catch (error) {
        console.error('❌ Check failed:', error);
    }
}

checkAdityaRecords();