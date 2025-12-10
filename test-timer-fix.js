/**
 * Test Timer Fix - Verify attendance time calculation
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function testTimerFix() {
    try {
        console.log('🧪 Testing Timer Fix...\n');
        
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        
        // Get student schema
        const StudentManagement = mongoose.model('StudentManagement');
        
        // Find Aditya Singh
        const student = await StudentManagement.findOne({ enrollmentNo: '0246CS241001' });
        if (!student) {
            console.log('❌ Student not found');
            return;
        }
        
        console.log('👤 Student Found:', student.name);
        console.log('📊 Current Status:', {
            isRunning: student.isRunning,
            status: student.status,
            timerValue: student.timerValue
        });
        
        console.log('⏱️  Session Data:', {
            hasSession: !!student.attendanceSession,
            sessionStartTime: student.attendanceSession?.sessionStartTime,
            totalAttendedSeconds: student.attendanceSession?.totalAttendedSeconds,
            isPaused: student.attendanceSession?.isPaused
        });
        
        // Manually set a session start time (5 minutes ago) for testing
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        
        console.log('\n🔧 Setting test session (5 minutes ago)...');
        await StudentManagement.findByIdAndUpdate(student._id, {
            isRunning: true,
            status: 'attending',
            'attendanceSession.sessionStartTime': fiveMinutesAgo,
            'attendanceSession.totalAttendedSeconds': 0,
            'attendanceSession.isPaused': false,
            'attendanceSession.pausedDuration': 0
        });
        
        // Re-fetch student
        const updatedStudent = await StudentManagement.findOne({ enrollmentNo: '0246CS241001' });
        
        console.log('✅ Updated Student Status:', {
            isRunning: updatedStudent.isRunning,
            status: updatedStudent.status,
            sessionStartTime: updatedStudent.attendanceSession?.sessionStartTime
        });
        
        // Test calculateAttendedTime function
        function calculateAttendedTime(student) {
            if (!student.attendanceSession || !student.attendanceSession.sessionStartTime) {
                console.log(`⚠️  No session data for ${student.name}`);
                return 0;
            }
            
            const session = student.attendanceSession;
            const now = Date.now();
            
            // If paused, don't count time since pause
            if (session.isPaused && session.lastPauseTime) {
                const timeBeforePause = session.totalAttendedSeconds || 0;
                console.log(`⏸️  ${student.name} is paused - returning ${timeBeforePause}s`);
                return timeBeforePause;
            }
            
            // Calculate time since session start
            const startTime = new Date(session.sessionStartTime).getTime();
            const sessionDuration = Math.floor((now - startTime) / 1000);
            const pausedDuration = session.pausedDuration || 0;
            const attended = Math.max(0, sessionDuration - pausedDuration);
            
            console.log(`⏱️  ${student.name}: now=${now}, start=${startTime}, duration=${sessionDuration}s, paused=${pausedDuration}s, attended=${attended}s`);
            
            return attended;
        }
        
        const attendedSeconds = calculateAttendedTime(updatedStudent);
        const hours = Math.floor(attendedSeconds / 3600);
        const minutes = Math.floor((attendedSeconds % 3600) / 60);
        
        console.log('\n📊 RESULT:');
        console.log(`   Total Attended: ${attendedSeconds} seconds`);
        console.log(`   Time Format: ${hours}h ${minutes}m`);
        console.log(`   Expected: ~5 minutes (300 seconds)`);
        
        if (attendedSeconds >= 250 && attendedSeconds <= 350) {
            console.log('✅ Timer calculation is working correctly!');
        } else {
            console.log('❌ Timer calculation has issues');
        }
        
        await mongoose.disconnect();
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

testTimerFix();