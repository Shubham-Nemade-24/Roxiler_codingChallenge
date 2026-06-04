# Store Rating App

This is my fullstack project (Built as a part of Roxiler Coding Challenge) for submitting ratings to stores. Users can signup, login and rate stores from 1 to 5.

There are 3 roles - Admin, Normal User and Store Owner. Each role has different features.

## Tech Stack

- Frontend - React.js
- Backend - Express.js (Node)
- Database - PostgreSQL

## How to Setup

### Step 1 - Database

You need to have PostgreSQL installed. Open terminal and create database:

```
psql -U your_username
CREATE DATABASE store_rating_db;
\q
```

Then open `backend/db.js` and update the user and password to match your postgres setup.

### Step 2 - Backend

```
cd backend
npm install
npm run seed
npm start
```

The seed command will create the tables and a default admin account.

Backend will run on http://localhost:5001

### Step 3 - Frontend

Open new terminal:

```
cd frontend
npm install
npm start
```

Frontend will run on http://localhost:3000

## Default Admin Account

Email: admin@admin.com
Password: Admin@123

## Features

- Admin can add users and stores, see dashboard with counts, filter and sort tables
- Normal users can signup, browse stores, give ratings from 1-5, change password
- Store owners can see who rated their store and the average rating
- All forms have validation (name 20-60 chars, password 8-16 with uppercase and special char, etc)
- Tables are sortable by clicking column headers
# Roxiler_codingChallenge
