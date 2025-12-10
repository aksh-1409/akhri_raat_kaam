/**
 * Database Migration Script - Field Standardization
 * 
 * This script migrates the database to use standardized field names
 * across all collections to eliminate duplicate field issues.
 * 
 * CRITICAL: Run this script AFTER deploying the updated code
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function migrateFieldStandardization() {
    try {
        console.log('🚀 Starting Field Standardization Migration...');
        
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        
        const db = mongoose.connection.db;
        
        // 1. Migrate StudentManagement Collection
        console.log('\n📚 Migrating StudentManagement collection...');
        const studentResult = await db.collection('studentmanagements').updateMany(
    