# Field Standardization Plan - Duplicate Field Corrections

## Overview
This document outlines the systematic correction of duplicate fields across the entire codebase to eliminate inconsistencies and potential bugs.

## Standardization Rules

### 1. Student Identification
- **KEEP:** `enrollmentNo` (String)
- **REMOVE:** `enrollmentNumber`, `enrollment_no`
- **KEEP:** `studentId` (for MongoDB ObjectId references)

### 2. Teacher Identification  
- **KEEP:** `employeeId` (String)
- **REMOVE:** `employee_id`, `teacherId` (except in API parameters)

### 3. Academic Division
- **KEEP:** `branch` (String) - for students
- **KEEP:** `department` (String) - for teachers (different concept)
- **REMOVE:** `course` (migrate to `branch`)

### 4. Names
- **KEEP:** `name` (String)
- **REMOVE:** `studentName`, `teacherName` (use `name` in context)

### 5. Photos
- **KEEP:** `photoUrl` (String)
- **REMOVE:** `profileImage`, `profilePhoto`, `imageUrl`

### 6. Timestamps
- **KEEP:** `createdAt`, `updatedAt` (Date)
- **REMOVE:** `lastUpdated` (migrate to `updatedAt`)

### 7. Status Fields
- **KEEP:** `status` (String) for attendance states
- **KEEP:** `isActive` (Boolean) for entity states

## Files to Update
1. index.js (main server file)
2. App.js (main React Native component)
3. Database schemas
4. API endpoints
5. Frontend components
6. Admin panel files
7. Utility scripts

## Implementation Order
1. Database schemas first
2. Server-side API endpoints
3. Frontend components
4. Admin panel
5. Utility scripts
6. Documentation updates

---
**Status:** Planning Complete - Ready for Implementation
**Date:** December 10, 2025