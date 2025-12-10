/**
 * Fix Attendance Records Schema - Update to standardized format
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function fixAttendanceSchema() {
    try {
        console.log('🔧 Fixing attendance records schema and data...\n');
        
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        
        const db = mongoose.connection.db;
        
        // Get all attendance records
        const records = await db.collection('attendancerecords').find({}).toArray();
        console.log(`📊 Found ${records.length} attendance records to fix`);
        
        let updatedCount = 0;
        
        for (const record of records) {
            const updates = {};
            
            // 1. Fix field names
            if (record.enrollmentNumber && !record.enrollmentNo) {
                updates.enrollmentNo = record.enrollmentNumber;
                updates.$unset = { enrollmentNumber: "" };
            }
            
            // 2. Calculate totalAttended from lecturesAttended (if missing)
            if (!record.totalAttended && record.lecturesAttended !== undefined) {
                // Convert lectures to seconds (50 minutes = 3000 seconds per lecture)
                updates.totalAttended = record.lecturesAttended * 3000;
            }
            
            // 3. Calculate totalClassTime from totalLectures (if missing)
            if (!record.totalClassTime && record.totalLectures !== undefined) {
                // Convert total lectures to seconds (50 minutes = 3000 seconds per lecture)
                updates.totalClassTime = record.totalLectures * 3000;
            }
            
            // 4. Calculate dayPercentage (if missing)
            if (!record.dayPercentage && updates.totalAttended && updates.totalClassTime) {
                updates.dayPercentage = updates.totalClassTime > 0 
                    ? Math.round((updates.totalAttended / updates.totalClassTime) * 100)
                    : 0;
            }
            
            // 5. Set timerValue to match totalAttended
            if (updates.totalAttended) {
                updates.timerValue = updates.totalAttended;
            }
            
            // 6. Update status based on attendance
            if (updates.totalAttended > 0 && record.status === 'absent') {
                updates.status = 'present';
            }
            
            // Apply updates if any
            if (Object.keys(updates).length > 0) {
                const updateDoc = { $set: updates };
                if (updates.$unset) {
                    updateDoc.$unset = updates.$unset;
                    delete updates.$unset;
                }
                
                await db.collection('attendancerecords').updateOne(
                    { _id: record._id },
                    updateDoc
                );
                
                updatedCount++;
            }
            
            if (updatedCount % 100 === 0) {
                console.log(`   Updated ${updatedCount} records...`);
            }
        }
        
        console.log(`\n✅ Updated ${updatedCount} attendance records`);
        
        // Test the updated records
        console.log('\n📊 Sample updated records:');
        const sampleRecords = await db.collection('attendancerecords').find({
            totalAttended: { $exists: true, $gt: 0 }
        }).limit(5).toArray();
        
        sampleRecords.forEach(record => {
            const hours = Math.floor(record.totalAttended / 3600);
            const minutes = Math.floor((record.totalAttended % 3600) / 60);
            console.log(`   ${record.name}: ${hours}h ${minutes}m (${record.dayPercentage}%) - ${record.status}`);
        });
        
        // Check field standardization
        console.log('\n🔍 Field Standardization Check:');
        const oldFieldCount = await db.collection('attendancerecords').countDocuments({ 
            enrollmentNumber: { $exists: true } 
        });
        const newFieldCount = await db.collection('attendancerecords').countDocuments({ 
            enrollmentNo: { $exists: true } 
        });
        const totalAttendedCount = await db.collection('attendancerecords').countDocuments({ 
            totalAttended: { $exists: true } 
        });
        
        console.log(`   Records with old 'enrollmentNumber': ${oldFieldCount} (should be 0)`);
        console.log(`   Records with new 'enrollmentNo': ${newFieldCount} (should be ${records.length})`);
        console.log(`   Records with 'totalAttended': ${totalAttendedCount} (should be ${records.length})`);
        
        await mongoose.disconnect();
        console.log('\n🎉 Schema fix completed successfully!');
        
    } catch (error) {
        console.error('❌ Schema fix failed:', error);
    }
}

fixAttendanceSchema();