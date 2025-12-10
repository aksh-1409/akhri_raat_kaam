/**
 * Test Script - Field Standardization Verification
 * 
 * This script tests that all field standardization changes work correctly
 * and that there are no remaining duplicate field issues.
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function testFieldStandardization() {
    try {
        console.log('🧪 Testing Field Standardization...\n');
        
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        
        const db = mongoose.connection.db;
        
        // Test 1: Check StudentManagement schema
        console.log('📚 Testing StudentManagement collection...');
        const student = await db.collection('studentmanagements').findOne();
        if (student) {
            console.log(`   ✅ Has name: ${student.name ? '✓' : '✗'}`);
            console.log(`   ✅ Has enrollmentNo: ${student.enrollmentNo ? '✓' : '✗'}`);
            console.log(`   ✅ Has branch: ${student.branch ? '✓' : '✗'}`);
            console.log(`   ✅ Has updatedAt: ${student.updatedAt ? '✓' : '✗'}`);
            console.log(`   ❌ Has course (should be removed): ${student.course ? '✗ FOUND' : '✓ REMOVED'}`);
            console.log(`   ❌ Has lastUpdated (should be removed): ${student.lastUpdated ? '✗ FOUND' : '✓ REMOVED'}`);
        }
        
        // Test 2: Check AttendanceSession schema
        console.log('\n📝 Testing AttendanceSession collection...');
        const session = await db.collection('attendancesessions').findOne();
        if (session) {
            console.log(`   ✅ Has name: ${session.name ? '✓' : '✗'}`);
            console.log(`   ✅ Has updatedAt: ${session.updatedAt ? '✓' : '✗'}`);
            console.log(`   ❌ Has studentName (should be removed): ${session.studentName ? '✗ FOUND' : '✓ REMOVED'}`);
            console.log(`   ❌ Has lastUpdate (should be removed): ${session.lastUpdate ? '✗ FOUND' : '✓ REMOVED'}`);
        }
        
        // Test 3: Check AttendanceRecord schema
        console.log('\n📊 Testing AttendanceRecord collection...');
        const record = await db.collection('attendancerecords').findOne();
        if (record) {
            console.log(`   ✅ Has name: ${record.name ? '✓' : '✗'}`);
            console.log(`   ❌ Has studentName (should be removed): ${record.studentName ? '✗ FOUND' : '✓ REMOVED'}`);
        }
        
        // Test 4: Check Timetable schema
        console.log('\n📅 Testing Timetable collection...');
        const timetable = await db.collection('timetables').findOne();
        if (timetable) {
            console.log(`   ✅ Has updatedAt: ${timetable.updatedAt ? '✓' : '✗'}`);
            console.log(`   ❌ Has lastUpdated (should be removed): ${timetable.lastUpdated ? '✗ FOUND' : '✓ REMOVED'}`);
        }
        
        // Test 5: Count documents with old fields
        console.log('\n🔍 Checking for remaining duplicate fields...');
        
        const studentsWithCourse = await db.collection('studentmanagements').countDocuments({ course: { $exists: true } });
        const studentsWithLastUpdated = await db.collection('studentmanagements').countDocuments({ lastUpdated: { $exists: true } });
        const sessionsWithStudentName = await db.collection('attendancesessions').countDocuments({ studentName: { $exists: true } });
        const recordsWithStudentName = await db.collection('attendancerecords').countDocuments({ studentName: { $exists: true } });
        
        console.log(`   Students with 'course' field: ${studentsWithCourse} (should be 0)`);
        console.log(`   Students with 'lastUpdated' field: ${studentsWithLastUpdated} (should be 0)`);
        console.log(`   Sessions with 'studentName' field: ${sessionsWithStudentName} (should be 0)`);
        console.log(`   Records with 'studentName' field: ${recordsWithStudentName} (should be 0)`);
        
        // Summary
        console.log('\n📋 SUMMARY:');
        const totalIssues = studentsWithCourse + studentsWithLastUpdated + sessionsWithStudentName + recordsWithStudentName;
        
        if (totalIssues === 0) {
            console.log('✅ ALL TESTS PASSED - Field standardization is complete!');
        } else {
            console.log(`❌ ${totalIssues} issues found - Migration may be incomplete`);
        }
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
}

testFieldStandardization();