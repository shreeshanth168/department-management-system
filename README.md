# Department Management System

A backend REST API to manage company departments, department heads and employees.
Includes user registration and login using JWT.

## Tech Stack
- Node.js, Express
- MongoDB (Mongoose)
- JWT authentication, bcrypt

## Setup
1. Run `npm install`
2. Create a `.env` file with `PORT`, `MONGO_URI` and `JWT_SECRET`
3. Run `npm run dev`

## API Endpoints
Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

Departments (token required)
- POST /api/departments
- GET /api/departments
- GET /api/departments/:id
- PUT /api/departments/:id
- DELETE /api/departments/:id

Employees (token required)
- POST /api/employees
- GET /api/employees
- GET /api/employees/:id
- PUT /api/employees/:id
- DELETE /api/employees/:id