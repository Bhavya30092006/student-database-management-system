# Student Database Management System

A BCA minor project built with:
- HTML5
- CSS3
- Vanilla JavaScript
- Node.js + Express
- MySQL

## Features
- Modern responsive dashboard
- Add, edit and delete students
- Search students
- Filter by course
- Student statistics
- MySQL persistent storage
- REST API
- Clean separation of frontend, backend and database

## 1. Requirements
Install:
- Node.js (LTS)
- MySQL Server
- VS Code

## 2. Database setup
Open MySQL Workbench or MySQL command line and run:

```sql
SOURCE database/schema.sql;
```

Or copy the SQL from `database/schema.sql` into MySQL Workbench and execute it.

The database is named `student_db`.

## 3. Configure MySQL
Open `.env` and change these values to match your MySQL installation:

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_db
PORT=5000

## 4. Install and run
Open the project folder in VS Code terminal:

```bash
npm install
npm start
```

Then open:
http://localhost:5000

For development with auto restart:
```bash
npm run dev
```

## API
GET    /api/students
GET    /api/students/:id
POST   /api/students
PUT    /api/students/:id
DELETE /api/students/:id

## Suggested viva explanation
Frontend -> HTML/CSS/JavaScript
Backend -> Node.js/Express
Database -> MySQL
Communication -> REST API using JSON

Never put database credentials inside frontend JavaScript.
