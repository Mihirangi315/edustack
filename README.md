# EduTrack — Full Stack Student Management System

A full-stack Student Management System built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MySQL**.

## Features
- **Dashboard Metrics**: Total students, active students, average GPA, and department count.
- **Full CRUD**: Create, read, update, and delete student records with validation.
- **Search & Filtering**: Search by Student ID, name, email, or department, plus filter by department and enrollment status.
- **MySQL Persistence**: Relational schema with seed data in `server/schema.sql`.

## Prerequisites
- **Node.js** (v18+ recommended)
- **MySQL** (v8.0+ or MariaDB)

## Setup Instructions

### 1. Database Setup
Run the SQL script in `server/schema.sql` using your MySQL client or Workbench:
```sql
SOURCE server/schema.sql;
```

### 2. Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env with your MySQL username and password
npm install
npm run dev
```
The Express API runs on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The React app runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

